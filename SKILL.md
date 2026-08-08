---
name: flow-glow-ui
description: >-
  Create polished animated glow-border UI effects for buttons, cards, search
  fields, forms, panels, and compact controls. Use when the user asks for
  流光、跑马灯边框、霓虹描边、沿边缘移动的高光、glowing border、animated
  gradient border, or a premium dark UI with restrained luminous accents.
  Prefer CSS conic-gradient + mask for ordinary UI. Use SVG or WebGL only when
  the path is irregular or the light must deform like liquid.
---

# Flow Glow UI

## 目标

制作一条沿组件边缘运动的高亮光带，并保持以下特征：

- 光只存在于边框区域，不覆盖内容。
- 高亮核心短、清晰，前后具有柔和衰减。
- 外发光是边线的模糊副本，而不是厚重实色描边。
- 动画克制，不让整个界面同时闪烁。
- 组件尺寸、圆角和内容可以自由变化。

适用于按钮、卡片、搜索栏、输入框、表单提交区、状态面板和弹窗。

---

## 默认技术路线

普通圆角组件优先使用：

```text
conic-gradient
+ CSS mask 挖空中心
+ 复制两层 blur
+ CSS @property 驱动角度动画
```

结构：

```html
<div class="flow-frame">
  <span class="flow-ring flow-ring--far"></span>
  <span class="flow-ring flow-ring--blur"></span>
  <span class="flow-ring"></span>

  <div class="real-content">
    ...
  </div>
</div>
```

不要直接给真实内容元素加旋转背景。把流光放在独立装饰层中，内容层覆盖在上方。

---

## 核心 CSS

### 1. 注册可动画角度

```css
@property --flow-angle {
  syntax: "<angle>";
  inherits: false;
  initial-value: 300deg;
}
```

`@property` 让浏览器可以对角度做连续插值。没有它时，部分浏览器会把渐变角度当成离散值，动画可能跳变。

### 2. 容器

```css
.flow-frame {
  --flow-angle: 300deg;
  --flow-speed: 4.2s;
  --flow-blur: 12px;
  --flow-blur-far: 22px;
  --flow-thickness: 1.25px;
  --flow-intensity: 1;
  --flow-opacity: 1;
  --flow-rgb: 154 82 255;
  --flow-hot-rgb: 238 209 255;

  position: relative;
  isolation: isolate;
  border-radius: 18px;
}
```

圆角由 `.flow-frame` 统一控制。所有流光层和内容层都继承该圆角。

### 3. 清晰边线

```css
.flow-ring {
  position: absolute;
  inset: 0;
  z-index: -1;
  padding: var(--flow-thickness);
  border-radius: inherit;
  pointer-events: none;

  background: conic-gradient(
    from var(--flow-angle),

    transparent 0deg 236deg,
    rgb(var(--flow-rgb) / .02) 248deg,
    rgb(var(--flow-rgb) / .22) 267deg,
    rgb(var(--flow-rgb) / .82) 286deg,

    rgb(var(--flow-hot-rgb) / .98) 300deg,

    rgb(var(--flow-rgb) / .90) 311deg,
    rgb(var(--flow-rgb) / .30) 329deg,
    transparent 350deg 360deg
  );

  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;

  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;

  animation: flow-orbit var(--flow-speed) linear infinite;
}
```

`padding` 决定边框宽度。两层 mask 相减后，只保留 padding 对应的环形区域。

### 4. 光晕层

```css
.flow-ring--blur {
  inset: -1px;
  padding: calc(var(--flow-thickness) + 2px);
  filter: blur(var(--flow-blur));
  opacity: .85;
}

.flow-ring--far {
  inset: -5px;
  padding: calc(var(--flow-thickness) + 5px);
  filter:
    blur(var(--flow-blur-far))
    brightness(var(--flow-intensity))
    opacity(34%);
  opacity: var(--flow-opacity);
}
```

推荐三层：

1. 清晰边线：确定形状。
2. 中距离光晕：制造亮度和质感。
3. 远距离光晕：制造空气感。

不要单纯增加清晰边线宽度。边线太厚会变成廉价霓虹灯管。

### 5. 动画

```css
@keyframes flow-orbit {
  to {
    --flow-angle: 660deg;
  }
}
```

从 `300deg` 到 `660deg` 等于旋转一周。默认速度建议为 `3.5s–6s`。

---


## CSS 派生数值的兼容性陷阱

不要依赖下面这种写法：

```css
filter: blur(calc(var(--flow-blur) * 1.75));
opacity: calc(var(--flow-opacity) * .85);
```

虽然较新的 CSS Values 规范逐步支持乘除运算，但不同浏览器和嵌入式预览环境仍可能把整个声明判定为无效。结果通常是：滑块数字变化了，真实光晕却几乎没有变化。

更稳妥的方式是提前维护独立变量：

```css
--flow-blur: 12px;
--flow-blur-far: 22px;
```

```css
.flow-ring--blur {
  filter: blur(var(--flow-blur));
}

.flow-ring--far {
  filter: blur(var(--flow-blur-far));
}
```

需要按比例联动时，由 JavaScript 计算派生值：

```js
const near = Number(value);
const far = near * 1.85;

frame.style.setProperty("--flow-blur", `${near}px`);
frame.style.setProperty("--flow-blur-far", `${far}px`);
```

对于交互式调参面板，优先把 `animationDuration` 和 `filter` 直接写到实际流光节点，避免变量被局部样式覆盖。

---

## 光带设计

光带质量主要由 `conic-gradient` 的角度分布决定。

### 短促高亮

适合主按钮：

```css
transparent 0deg 255deg,
rgba(...) 270deg,
white 300deg,
rgba(...) 320deg,
transparent 340deg 360deg
```

特点：

- 高亮中心窄。
- 对比强。
- 视觉焦点明确。
- 不适合大量组件同时使用。

### 长而柔和

适合搜索栏和输入框：

```css
transparent 0deg 205deg,
rgba(...) 235deg,
rgba(...) 275deg,
white 305deg,
rgba(...) 335deg,
transparent 360deg
```

特点：

- 光带较长。
- 运动感更平稳。
- 不容易干扰输入内容。

### 双光带

在一个 `conic-gradient` 中放置两段高亮，间隔约 `180deg`。只用于尺寸较大的面板或等待状态。小按钮中通常显得拥挤。

---

## 交互策略

### 主按钮

使用持续动画：

```css
.flow-always {
  --flow-opacity: 1;
}
```

每个页面建议只保留一个持续高亮的主按钮。

### 卡片

默认弱化，悬停时增强：

```css
.flow-on-hover {
  --flow-opacity: .12;
}

.flow-on-hover:hover,
.flow-on-hover:focus-within {
  --flow-opacity: 1;
}
```

卡片本体可以同时轻微上浮：

```css
.flow-on-hover:hover {
  transform: translateY(-4px);
}
```

不要让整个卡片网格中的每张卡都保持满亮度循环。

### 搜索栏和表单

聚焦时启动：

```css
.flow-on-focus {
  --flow-opacity: .06;
}

.flow-on-focus:hover {
  --flow-opacity: .25;
}

.flow-on-focus:focus-within {
  --flow-opacity: 1;
}
```

表单错误不应继续使用紫色流光表达。错误状态必须使用明确的红色边框、错误文字和图标。

---

## 内容层

真实内容需要位于流光之上：

```css
.real-content {
  position: absolute;
  inset: 1px;
  border-radius: calc(18px - 1px);
  background: #11141a;
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.035),
    0 18px 50px rgba(0,0,0,.2);
}
```

内容层应当略微向内收缩，通常是 `1px–2px`。如果完全覆盖到容器边缘，清晰边线会被遮住。

黑色表面不要使用纯平色。推荐叠加极弱的顶部高光：

```css
background:
  radial-gradient(
    110% 100% at 60% -18%,
    rgba(255,255,255,.045),
    transparent 50%
  ),
  #020203;
```

---

## 参数建议

| 场景 | 速度 | 清晰边线 | 中层模糊 | 默认透明度 |
|---|---:|---:|---:|---:|
| 主按钮 | 3.2–4.8s | 1.2–1.6px | 9–14px | 1 |
| 小卡片 | 4.5–7s | 0.8–1.2px | 10–16px | 0.08–0.18 |
| 搜索栏 | 4–6s | 0.8–1.1px | 8–14px | 0.05–0.1 |
| 表单字段 | 4.5–7s | 0.7–1px | 7–12px | 0.04–0.08 |
| 大面板 | 6–10s | 0.7–1px | 14–24px | 0.05–0.15 |

这些是视觉起点，不是固定值。

---

## 色彩

使用 RGB 三元组变量，方便调整透明度：

```css
--flow-rgb: 154 82 255;
--flow-hot-rgb: 238 209 255;
```

常用组合：

```css
/* 紫色 */
--flow-rgb: 154 82 255;
--flow-hot-rgb: 238 209 255;

/* 青蓝 */
--flow-rgb: 44 174 255;
--flow-hot-rgb: 216 246 255;

/* 暖金 */
--flow-rgb: 255 173 61;
--flow-hot-rgb: 255 244 207;
```

高亮核心接近白色，光晕才使用主题色。整条光带都使用高饱和纯色会缺少真实的亮度层次。

---

## React 封装

```tsx
import type { CSSProperties, ReactNode } from "react";

type FlowStyle = CSSProperties & {
  "--flow-speed"?: string;
  "--flow-blur"?: string;
  "--flow-rgb"?: string;
};

interface FlowFrameProps {
  children: ReactNode;
  className?: string;
  speed?: number;
  blur?: number;
  rgb?: string;
}

export function FlowFrame({
  children,
  className = "",
  speed = 4.2,
  blur = 12,
  rgb = "154 82 255",
}: FlowFrameProps) {
  const style: FlowStyle = {
    "--flow-speed": `${speed}s`,
    "--flow-blur": `${blur}px`,
    "--flow-rgb": rgb,
  };

  return (
    <div className={`flow-frame ${className}`} style={style}>
      <span className="flow-ring flow-ring--far" aria-hidden />
      <span className="flow-ring flow-ring--blur" aria-hidden />
      <span className="flow-ring" aria-hidden />
      {children}
    </div>
  );
}
```

组件内容必须自己定义背景和尺寸。`FlowFrame` 只负责光效，不负责业务 UI。

---

## Tailwind 使用方法

复杂的 mask 与 conic-gradient 不建议全部写进 Tailwind class。保留一个小型 CSS layer：

```css
@layer components {
  .flow-frame { ... }
  .flow-ring { ... }
  .flow-ring--blur { ... }
  .flow-ring--far { ... }
}
```

在 JSX 中组合：

```tsx
<div className="flow-frame flow-on-focus h-14 rounded-2xl">
  <span className="flow-ring flow-ring--far" />
  <span className="flow-ring flow-ring--blur" />
  <span className="flow-ring" />
  <input className="absolute inset-px rounded-[15px] bg-zinc-950 px-4" />
</div>
```

---

## 可访问性

遵循系统的减少动态效果设置：

```css
@media (prefers-reduced-motion: reduce) {
  .flow-ring {
    animation: none;
  }
}
```

流光只是装饰，不应承载唯一的信息。加载、错误、成功和禁用状态必须仍然通过文字、图标或明确颜色表达。

装饰层添加：

```html
<span class="flow-ring" aria-hidden="true"></span>
```

并设置：

```css
pointer-events: none;
```

---

## 性能

### 推荐

- 动画只改变注册后的角度变量。
- 同屏持续动画控制在少量关键组件。
- 光晕层不超过三层。
- 卡片使用 hover 或 focus 触发。
- 在移动端减少 blur 半径和同时运动的组件数量。

### 避免

- 每帧通过 JavaScript 更新渐变。
- 在大型滚动列表中给每一项持续播放。
- 对整页大面积元素使用 30px 以上 blur。
- 同时叠加 `filter: blur()`、`backdrop-filter` 和复杂混合模式到大量节点。
- 为了更亮而无限复制光晕层。

当页面存在几十个卡片时，可用 `IntersectionObserver` 暂停屏幕外动画。

---

## 浏览器兼容

核心依赖：

- `conic-gradient`
- CSS mask
- `mask-composite` / `-webkit-mask-composite`
- `@property`

生产环境同时保留标准属性和 WebKit 前缀。

如果必须兼容较旧浏览器：

1. 将动画退化为静态渐变边框。
2. 使用 `::before` 的旋转大渐变图层，并由父容器 `overflow: hidden` 裁切。
3. 接受光带在非正方形组件上的速度不完全均匀。

---

## 何时改用 SVG

使用 SVG path stroke，当：

- 边框不是标准圆角矩形。
- 光必须沿自定义曲线移动。
- 需要精确控制光带在线段上的位置。
- 需要箭头、缺口、断续路径或不规则图标轮廓。

常用方法：

```text
SVG path
+ stroke-dasharray
+ stroke-dashoffset animation
+ duplicated blurred path
```

---

## 何时改用 WebGL Shader

仅在存在以下需求时使用 Shader：

- 光带像液体一样扭曲和分叉。
- 光线受到鼠标、噪声场或速度场影响。
- 表面具有折射、扰动和连续波纹。
- 多条能量流需要融合。
- 需要 bloom、色散或流体感。

基本构成：

```text
Rounded rectangle SDF
+ animated noise
+ angular coordinate
+ smoothstep light band
+ displacement
+ bloom
```

普通按钮、卡片、搜索栏和表单不需要 Shader。

---

## 视觉验收清单

完成后检查：

- 高亮中心是否接近白色，而不是整条纯紫色。
- 光带是否具有明显的前后衰减。
- 清晰边线是否保持在 2px 以内。
- 光晕是否柔和，而不是一圈实色描边。
- 内容层是否完全可读。
- 圆角处是否没有断裂或方形光斑。
- 一屏是否只有少量持续播放的高亮组件。
- hover、focus、error、disabled 状态是否互不混淆。
- 减少动态效果模式是否可用。
- 移动端是否没有明显掉帧。

---

## 生成任务时的默认输出

当被要求制作流光组件时，优先交付：

1. 一个无依赖、可直接打开的 HTML Demo。
2. 可复用的核心 CSS。
3. 按钮、卡片、搜索栏或表单中的至少两个实际案例。
4. React 封装；仅在用户项目使用 React 时加入。
5. 说明何处为持续动画，何处为 hover/focus 触发。
6. `prefers-reduced-motion` 与浏览器前缀。
