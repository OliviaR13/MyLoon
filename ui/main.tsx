// 把原版 liquid-glass 组件接到 Loon Box 现有的 DOM 上。
// 原有元素仍是唯一的状态来源和事件入口（只是隐藏），业务逻辑不改。
import { useEffect, useReducer, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { GlassLayer, GlassStyles } from './upstream/src/components/liquid-glass/glass-layer'
import { GlassTabs } from './upstream/src/components/liquid-glass/glass-tabs'
import { GlassSlideToConfirm } from './upstream/src/components/liquid-glass/glass-slide-to-confirm'
import { GlassSelect } from './upstream/src/components/liquid-glass/glass-select'
import { GlassSearch } from './upstream/src/components/liquid-glass/glass-search'
import { GlassBadge } from './upstream/src/components/liquid-glass/glass-badge'
import { GlassDropdownMenu, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator, GlassDropdownMenuTrigger } from './upstream/src/components/liquid-glass/glass-dropdown-menu'
// 与页面共用同一个模块实例（打包时保持外部引用）
import { state } from '../state.js'
import { Switch } from './upstream/src/components/liquid-glass/controls/Switch'
import { Checkbox } from './upstream/src/components/liquid-glass/controls/Checkbox'
import { COHESION } from './upstream/src/components/liquid-glass/engine'

// 关闭按钮间的液态粘连（COHESION）：原版引擎只按屏幕坐标判断相邻按钮，不区分弹窗与被遮住的主页，
// 也不区分顶栏/底栏与滚动内容；弹窗里的按钮经过主页按钮上方时，shader 会把重叠区域切掉形成缺口甚至整颗消失。
// 本站按钮均不拖拽（pull={false}），不需要按钮间粘连。
COHESION.on = false

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T & HTMLElement>(s)
const darkQuery = matchMedia('(prefers-color-scheme: dark)')
const theme = () => (document.documentElement.dataset.theme as 'light' | 'dark') || (darkQuery.matches ? 'dark' : 'light')

/** 原元素或主题一变就重画 */
function useWatch(el: Element) {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const o = new MutationObserver(bump)
    o.observe(el, { attributes: true, subtree: true, childList: true, characterData: true })
    o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    darkQuery.addEventListener('change', bump)
    bump()
    return () => { o.disconnect(); darkQuery.removeEventListener('change', bump) }
  }, [el])
  return bump
}

function slotAfter(el: HTMLElement, cls = '') {
  const slot = document.createElement('span')
  slot.className = `ui-slot ${cls}`
  el.after(slot)
  el.classList.add('ui-src')
  return slot
}

function SwitchBridge({ el, slot }: { el: HTMLButtonElement; slot: HTMLElement }) {
  const bump = useWatch(el)
  const turn = useRef(0)
  const on = el.getAttribute('aria-checked') === 'true'
  slot.hidden = el.hidden
  return (
    <Switch key={turn.current} checked={on} disabled={el.disabled} label="" theme={theme()}
      onChange={(next) => {
        el.click()
        // 原逻辑没有接受这次切换时，让组件回到真实状态
        queueMicrotask(() => { if ((el.getAttribute('aria-checked') === 'true') !== next) { turn.current++; bump() } })
      }} />
  )
}

function TabsBridge({ el, attr }: { el: HTMLElement; attr: string }) {
  useWatch(el)
  const buttons = [...el.querySelectorAll<HTMLButtonElement>('button')]
  const options = buttons.map((b) => {
    const small = b.querySelector('small')
    const text = [...b.childNodes].filter((n) => n !== small).map((n) => n.textContent).join('').trim()
    return { value: b.getAttribute(attr)!, label: (small ? <>{text} <small className="tab-n">{small.querySelector('.sr-only')?.textContent ?? small.textContent}</small></> : text) as ReactNode }
  })
  const value = buttons.find((b) => b.getAttribute('aria-pressed') === 'true')?.getAttribute(attr) ?? null
  return (
    <GlassTabs aria-label={el.getAttribute('aria-label') ?? ''} size={el.id === 'tabs' ? 'lg' : 'md'} options={options} value={value}
      onValueChange={(v) => buttons.find((b) => b.getAttribute(attr) === v)?.click()} />
  )
}

function CheckBridge({ input, label }: { input: HTMLInputElement; label: string }) {
  const bump = useWatch(input.parentElement!)
  useEffect(() => {
    input.addEventListener('change', bump)
    // 脚本直接改 .checked 不会触发事件：弹窗开关时再对一次
    const dialog = input.closest('dialog')!
    const o = new MutationObserver(() => queueMicrotask(bump))
    o.observe(dialog, { attributes: true })
    return () => { input.removeEventListener('change', bump); o.disconnect() }
  }, [input, bump])
  return <Checkbox checked={input.checked} disabled={input.disabled} label={label} theme={theme()}
    onChange={(next) => { if (input.checked !== next) input.click() }} />
}

function SlideBridge({ btn }: { btn: HTMLButtonElement }) {
  useWatch(btn.closest('dialog')!)
  const lbl = btn.querySelector('span')?.textContent?.trim() || '确认注销'
  return (
    <GlassSlideToConfirm key={String(btn.closest('dialog')!.open)} disabled={btn.disabled} pendingLabel="提交中…" successLabel="已提交"
      errorLabel="没有成功，请重试" fillClassName="bg-red-600 text-white" resetAfter={1500} hint={false}
      onConfirm={() => new Promise<void>((resolve, reject) => {
        btn.click()
        // 原逻辑在提交时给按钮打 data-busy；结束后按是否进入完成页判断成败
        setTimeout(function check() {
          if (btn.dataset.busy !== undefined && btn.dataset.busy !== 'false') return void setTimeout(check, 150)
          $('#deleteDone')!.hidden ? reject(new Error('not confirmed')) : resolve()
        }, 300)
      })}>
      {`滑动以${lbl}`}
    </GlassSlideToConfirm>
  )
}

const searchIcon = <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10" /></svg>

/** 搜索：原版 GlassSearch。输入写回原搜索框（原逻辑照常过滤列表），点结果打开插件详情 */
function SearchBridge({ input }: { input: HTMLInputElement }) {
  useWatch($('#results')!)
  const typed = useRef('')
  const turn = useRef(0)
  // 原逻辑清空了搜索（如「重置筛选」）：换一个新的空搜索框
  if (typed.current && !input.value) { typed.current = ''; turn.current++ }
  const items = (state.plugins as any[]).map((p) => ({
    value: String(p.id), label: String(p.name), description: String(p.description ?? ''), keywords: [String(p.category ?? ''), ...(p.tags ?? []).map(String)],
  }))
  const push = (q: string) => {
    typed.current = q
    if (input.value === q) return
    input.value = q
    input.dispatchEvent(new Event('input', { bubbles: true }))
  }
  return (
    <GlassSearch key={turn.current} label="搜索插件" placeholder="搜索插件" empty="没有找到" className="w-full"
      layers={[{ value: 'plugin', label: '插件', icon: searchIcon, items }]}
      onQueryChange={push}
      onAction={(item) => {
        document.querySelector<HTMLElement>(`#results .card[data-id="${CSS.escape(item.value)}"] .detail-btn`)?.click()
      }} />
  )
}

/** 分类筛选：原版 GlassSelect，选项照着原来那排分类标签 */
function FilterBridge({ box }: { box: HTMLElement }) {
  useWatch(box)
  const chips = [...box.querySelectorAll<HTMLButtonElement>('.chip-filter')]
  const options = chips.map((c) => ({ value: c.dataset.name!, label: `${c.dataset.name} ${c.querySelector('small')?.textContent ?? ''}` }))
  const value = chips.find((c) => c.getAttribute('aria-pressed') === 'true')?.dataset.name ?? null
  return (
    <GlassSelect label={<span className="sr-only">按分类筛选</span>} placeholder="分类" tempo="quick" options={options} value={value} disabled={!chips.length} className="ui-filter"
      onValueChange={(v) => chips.find((c) => c.dataset.name === v)?.click()} />
  )
}

/** 排序：原版 GlassDropdownMenu，菜单项转发给原排序菜单 */
function SortBridge({ box }: { box: HTMLElement }) {
  useWatch(box)
  const items = [...box.querySelectorAll<HTMLButtonElement>('.sort-item:not(.sort-pin)')].filter((b) => !b.hidden)
  const pin = box.querySelector<HTMLButtonElement>('.sort-pin')
  const mark = (b: Element | null) => <span aria-hidden="true" className="ui-mark">{b?.getAttribute('aria-checked') === 'true' ? '✓' : ''}</span>
  return (
    <GlassDropdownMenu tempo="quick">
      <GlassDropdownMenuTrigger className="ui-sort" aria-label={box.querySelector('.sort-btn')?.getAttribute('aria-label') ?? '排序'}>
        {`⇅ ${box.querySelector('.sort-text')?.textContent ?? ''}`}
      </GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent align="end">
        {items.map((b) => (
          <GlassDropdownMenuItem key={`${b.dataset.key}:${b.dataset.dir}`} onSelect={() => b.click()}>{mark(b)}{b.querySelector('span')?.textContent}</GlassDropdownMenuItem>
        ))}
        <GlassDropdownMenuSeparator />
        <GlassDropdownMenuItem onSelect={() => pin?.click()}>{mark(pin)}收藏置顶</GlassDropdownMenuItem>
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  )
}

/** 工具栏：搜索一行，筛选和排序一行 */
function toolbar(): ReactNode[] {
  const bar = $('.toolbar'), input = $<HTMLInputElement>('#searchInput') as HTMLInputElement | null
  const filters = $('#filters'), sort = $('#sortBox')
  if (!bar || !input || !filters || !sort) return []
  const add = (parent: Element, cls: string) => parent.appendChild(Object.assign(document.createElement('div'), { className: cls }))
  const search = add(bar, 'ui-search'), tools = add(bar, 'ui-tools')
  const left = add(tools, ''), right = add(tools, '')
  document.documentElement.classList.add('ui-bar')
  return [
    createPortal(<SearchBridge input={input} />, search),
    createPortal(<FilterBridge box={filters} />, left),
    createPortal(<SortBridge box={sort} />, right),
  ]
}

/** 按钮：原版 GlassLayer 直接挂到现有按钮上（它以父元素为玻璃本体），等同 GlassButton 的画法 */
const HOSTS = '.btn:not(.ui-src), .tile, .search-go'
let seq = 0
const keys = new WeakMap<Element, number>()
function Buttons() {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    let queued = false
    const o = new MutationObserver(() => {
      if (queued) return
      queued = true
      requestAnimationFrame(() => { queued = false; bump() })
    })
    o.observe(document.body, { childList: true, subtree: true })
    bump()
    return () => o.disconnect()
  }, [])
  // 原版玻璃层默认是对整页截图后折射，放进弹窗会截到弹窗下面的主页（透出「最新」「分类」之类的字）。
  // 所以弹窗里的按钮要给 GlassLayer 指定 backdrop="dialog"：折射的对象就是弹窗自己的内容。
  // 目前开放的弹窗：插件详情页底栏（#detail .detail-actions）和设置页（#settings）里的按钮；
  // 设置页的主题预览卡片（.tile）不挂：卡片里是一张小预览图，被折射后边缘会出现拖影，仍用原有的玻璃样式。注销等其他弹窗也一样不挂。
  const inDialogGlass = (el: Element) => !el.matches('.tile') && !!el.closest('#detail .detail-actions, #settings')
  return <>{[...document.querySelectorAll<HTMLElement>(HOSTS)].filter((el) => !el.closest('dialog') || inDialogGlass(el)).map((el) => {
    // 原逻辑改写按钮文字时会带走画布：换一个 key 重新挂载
    let key = keys.get(el)
    const canvas = el.querySelector(':scope > canvas')
    if (key === undefined || (el.dataset.glassHost !== undefined && !canvas)) { key = ++seq; keys.set(el, key) }
    if (el.dataset.glassHost === undefined) {
      el.dataset.glassHost = ''
      const remove = el.removeChild.bind(el)
      el.removeChild = <T extends Node>(c: T) => (c.parentNode === el ? (remove(c) as T) : c)
    }
    const filled = el.matches('.btn-primary, .btn-danger, .search-go')
    // 弹窗里底下的正文会滚过来：用带磨砂的材质，不让文字原样透出来
    const inDlg = !!el.closest('dialog')
    return createPortal(<GlassLayer material={filled || inDlg ? 'tinted' : 'clear'} blur={inDlg ? 10 : 0} pull={false} backdrop={inDlg ? 'dialog' : undefined} />, el, String(key))
  })}</>
}

/** 「有更新」徽章：原版 GlassBadge 挂到 js/updates.js 在卡片名称行里放的空槽（.upd-slot）。
 *  卡片每次重绘，槽位都是新的，所以和 Buttons 一样盯着列表的变化重新挂；颜色在 styles/updates.css 里换成站点强调色 */
const slotKeys = new WeakMap<Element, number>()
function Badges() {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const list = $('#results')
    if (!list) return
    let queued = false
    const o = new MutationObserver(() => {
      if (queued) return
      queued = true
      requestAnimationFrame(() => { queued = false; bump() })
    })
    o.observe(list, { childList: true, subtree: true })
    bump()
    return () => o.disconnect()
  }, [])
  return <>{[...document.querySelectorAll<HTMLElement>('#results .upd-slot')].map((slot) => {
    let key = slotKeys.get(slot)
    if (key === undefined) { key = ++seq; slotKeys.set(slot, key) }
    return createPortal(<GlassBadge speed={0.35}>有更新</GlassBadge>, slot, String(key))
  })}</>
}

function App() {
  const parts: ReactNode[] = []
  for (const el of document.querySelectorAll<HTMLButtonElement>('button.switch')) {
    const slot = slotAfter(el)
    parts.push(createPortal(<SwitchBridge el={el} slot={slot} />, slot))
  }
  for (const [sel, attr, cls] of [['#tabs', 'data-view', 'ui-wide'], ['#fullColsOpt', 'data-cols-opt', '']] as const) {
    const el = $(sel)
    if (el) parts.push(createPortal(<TabsBridge el={el} attr={attr} />, slotAfter(el, cls)))
  }
  const input = $<HTMLInputElement>('#deleteAck') as HTMLInputElement | null
  if (input) {
    const label = input.closest('label')!
    parts.push(createPortal(<CheckBridge input={input} label={label.textContent!.trim()} />, slotAfter(label, 'del-ack-ui')))
  }
  const btn = $<HTMLButtonElement>('#deleteConfirm') as HTMLButtonElement | null
  if (btn) parts.push(createPortal(<SlideBridge btn={btn} />, slotAfter(btn, 'ui-wide')))
  parts.push(...toolbar())
  return <>{parts}</>
}

/** 收藏的星星要飞向看得见的那个计数：原计数藏起来后没有尺寸 */
function aimFavFlight() {
  const old = $('#favCount')
  if (!old) return
  const own = old.getBoundingClientRect.bind(old)
  old.getBoundingClientRect = () => $('#tabs + .ui-slot .tab-n')?.getBoundingClientRect() ?? own()
}

/** 输入框聚焦时 iOS 会把页面往上顶一截：聚焦后把滚动位置放回去 */
function holdScroll() {
  addEventListener('focusin', (e) => {
    if (!(e.target as HTMLElement).closest?.('.ui-search')) return
    const y = scrollY
    for (const t of [30, 120, 300, 600]) setTimeout(() => { if (document.activeElement?.closest('.ui-search') && scrollY !== y) scrollTo(0, y) }, t)
  })
}

/** 弹窗开关后主页的玻璃要重新取景：打开时它们截到了弹窗，关掉后不重取就会映出弹窗里的字 */
function refreshAfterDialog() {
  const poke = () => document.querySelectorAll('canvas').forEach((c) => c.parentElement?.dispatchEvent(new Event('glass-measure')))
  const later = () => { for (const t of [60, 400, 900]) setTimeout(poke, t) }
  document.addEventListener('close', later, true)
  document.addEventListener('cancel', later, true)
  new MutationObserver((ms) => { if (ms.some((m) => (m.target as Element).tagName === 'DIALOG')) later() })
    .observe(document.body, { attributes: true, attributeFilter: ['open'], subtree: true })
}

export function mount() {
  const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: './styles/ui.css' })
  css.onload = () => {
    const host = document.body.appendChild(document.createElement('div'))
    // 槽位只创建一次：App 不订阅任何状态，只渲染一遍
    createRoot(host).render(<><GlassStyles /><App /><Buttons /><Badges /></>)
    // 等新控件画出来再撤掉首屏的隐藏（见 styles/toast-pull.css）
  }
  css.onerror = () => document.documentElement.classList.add('ui-ready')
  document.head.append(css)
  // 吸顶栏里的玻璃不跟页面滚动走（见 build.sh 里的补丁）
  $('.dock')?.setAttribute('data-glass-pinned', '')
  // 列表里的卡片按钮跟着页面一起走，背后的东西不变：页面滚动时不用重绘
  $('#results')?.setAttribute('data-glass-still', '')
  aimFavFlight()
  holdScroll()
  refreshAfterDialog()
}
mount()
