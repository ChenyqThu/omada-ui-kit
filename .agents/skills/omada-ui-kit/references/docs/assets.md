# Bundled Figma Icons, Hardware Photos & Illustrations (`@chenyqthu/omada-ui-kit/assets`)

Verified asset components backed by 610 icons, 585 hardware models, 180 Light/Dark illustrations, 275 client icons, and 47 brand SVGs. Never guess slugs — search with `query-catalog.mjs`.

### `CentralServiceSvg` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Omada Central top-bar service glyph.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `size` | `number` | No |  |

### `getGenericTopologyIconMeta` (`helper` · `@chenyqthu/omada-ui-kit/assets`)
Returns metadata for a generic topology icon symbol.

### `getGenericTopologyIconSvg` (`helper` · `@chenyqthu/omada-ui-kit/assets`)
Returns the raw inline SVG string for a generic topology icon symbol.

### `getGenericTopologyIconUrl` (`helper` · `@chenyqthu/omada-ui-kit/assets`)
Returns the runtime or CDN URL for a generic topology icon symbol.

### `GuardServiceSvg` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Omada Guard top-bar service glyph.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `size` | `number` | No |  |

### `hasAnimatedOmadaIllustration` (`helper` · `@chenyqthu/omada-ui-kit/assets`)
Checks whether an illustration slug supports `<SIllustration animated />` vector micro-animations.

### `hasOmadaIcon` (`helper` · `@chenyqthu/omada-ui-kit/assets`)
Checks whether an icon slug exists in the bundled Figma icon library.

### `hasOmadaIllustration` (`helper` · `@chenyqthu/omada-ui-kit/assets`)
Checks whether an illustration slug exists in the bundled Figma illustration library.

### `hasOmadaProductImage` (`helper` · `@chenyqthu/omada-ui-kit/assets`)
Checks whether a hardware product slug exists in the bundled product library.

### `NetworkServiceSvg` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Omada Network top-bar service glyph.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `size` | `number` | No |  |

### `OmadaLogo` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Official Omada wordmark SVG exported from Figma node `25947:13603`. Uses `currentColor` so it adapts to Top Bar (`#FFFFFF`) and light/dark surfaces.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `height` | `number` | No |  |

### `OmadaProLogo` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Official Omada Pro wordmark SVG (`omada-pro.svg`) using `currentColor` for lightweight core/shell bundles without importing the entire OAuth/brand media catalog.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `height` | `number` | No |  |

### `resolveOmadaOnlineModelUrl` (`helper` · `@chenyqthu/omada-ui-kit/assets`)
Resolves the cloud fallback URL for hardware models not present in the local bundled asset library (`/api/v2/cmd/devicemodelimg` style CDN endpoint).

### `resolveOmadaProductSlug` (`helper` · `@chenyqthu/omada-ui-kit/assets`)
Resolves a hardware model name, SKU, or legacy slug (e.g. `'ER8411'`, `'SX3016F'`, `'SG3428XMP'`, `'EAP783'`, `'NVR4032H'`, `'DS-P7001-08'`) to a bundled `OMADA_PRODUCTS` slug using Controller 6.4's `G` map, `getVMSModelIconName` rules, and normalized filename matching.

### `SBrandAsset` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Official Omada wordmark, app icon, and OAuth brand asset backed by `src/assets/brand/`.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `alt` | `string` | No |  |
| `className` | `string` | No |  |
| `fallback` | `React.ReactNode` | No |  |
| `height` | `number \| string` | No |  |
| `loading` | `'lazy' \| 'eager'` | No |  |
| `name` | `OmadaBrandAssetName` | Yes |  |
| `style` | `React.CSSProperties` | No |  |
| `theme` | `'light' \| 'dark' \| 'auto'` | No |  |
| `width` | `number \| string` | No |  |

### `SClientIcon` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Theme-aware Omada client device / OS / vendor icon backed by `src/assets/clients/{light,dark}/`.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `alt` | `string` | No |  |
| `className` | `string` | No |  |
| `fallback` | `React.ReactNode` | No |  |
| `loading` | `'lazy' \| 'eager'` | No |  |
| `name` | `OmadaClientIconName` | Yes |  |
| `size` | `number \| string` | No |  |
| `style` | `React.CSSProperties` | No |  |
| `theme` | `'light' \| 'dark' \| 'auto'` | No |  |

### `SDeviceIcon` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Semantic device type badge icon for Omada gateways, switches, APs, OLTs, cameras, NVRs, and clients.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `size` | `number` | No |  |
| `type` | `OmadaDeviceType` | Yes |  |

### `SIcon` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Official Omada SVG icon component backed by the 586 Figma icons in `src/assets/icons/`. Monochrome icons inherit `currentColor`; multi-color icons preserve Figma fills.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `className` | `string` | No |  |
| `color` | `string` | No |  |
| `name` | `OmadaIconName` | Yes |  |
| `size` | `number \| string` | No |  |
| `style` | `React.CSSProperties` | No |  |
| `title` | `string` | No |  |

### `SIllustration` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Theme-aware Omada illustration backed by `src/assets/illustrations/{light,dark}/`. Automatically selects the dark variant in Dark Mode when available, and supports opt-in inline vector micro-animations via `animated` on supported slugs.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `alt` | `string` | No |  |
| `animated` | `boolean` | No | Renders the built-in Light/Dark semantic vector micro-animation when available (`hasAnimatedOmadaIllustration(name)`). Automatically freezes under `<OmadaProvider motionMode="deterministic">` and `prefers-reduced-motion: reduce`, and falls back to the static illustration when `name` has no animated variant. |
| `className` | `string` | No |  |
| `fallback` | `React.ReactNode` | No |  |
| `height` | `number \| string` | No |  |
| `loading` | `'lazy' \| 'eager'` | No |  |
| `name` | `OmadaIllustrationName` | Yes |  |
| `style` | `React.CSSProperties` | No |  |
| `theme` | `'light' \| 'dark' \| 'auto'` | No |  |
| `width` | `number \| string` | No |  |

### `SProductImage` (`component` · `@chenyqthu/omada-ui-kit/assets`)
Theme-aware Omada hardware product thumbnail backed by `src/assets/products/{light,dark}/`, with automatic Controller 6.4 SKU/model resolution and optional online CDN fallback.

| Prop | Type | Req | Notes |
| :--- | :--- | :---: | :--- |
| `alt` | `string` | No |  |
| `className` | `string` | No |  |
| `fallback` | `React.ReactNode` | No |  |
| `loading` | `'lazy' \| 'eager'` | No |  |
| `model` | `string` | No | Optional hardware model/SKU (e.g. `'ER8411'`, `'SX3016F'`, `'NVR4032H'`). |
| `name` | `OmadaProductName \| (string & {})` | No |  |
| `onlineFallback` | `boolean \| string` | No | Controls online CDN fallback (`/model/{sku}?theme={theme}`) when no local bundled product image matches `name` or `model`. Pass `false` to disable, or a custom CDN base URL. |
| `roleHint` | `string` | No | Optional device role hint used when resolving unknown model strings. |
| `size` | `number \| string` | No |  |
| `style` | `React.CSSProperties` | No |  |
| `theme` | `'light' \| 'dark' \| 'auto'` | No |  |

## Asset Counts & Sample Verified Slugs
- **Icons (610)** — Categories: `app-category`, `button`, `custom`, `dashboard`, `event`, `general`, `map`, `member`, `other`, `quick-action`, `scene`, `sidebar`, `status`, `system`, `table`, `topbar`, `topo`
  - Sample slugs: `app-category-advertisement-and-analytic-services`, `app-category-ai`, `app-category-app-stores-and-os-updates`, `app-category-audio-entertainment`, `app-category-books-and-magazines`, `app-category-books-and-magazines-2`, `app-category-certificate-authority`, `app-category-cloud-and-cdn-services`, `app-category-conference`, `app-category-cryptocurrency`, `app-category-database`, `app-category-development-tools-and-services`, `app-category-device-security`, `app-category-e-commerce`, `app-category-education`, `app-category-encrypted`, `app-category-enterprise-services`, `app-category-file-transfer`, `app-category-finance`, `app-category-food`
  - Search: `node scripts/query-catalog.mjs search-icons <keyword> 25`
- **Products (585)** — Sample slugs: `ac11-compatible`, `all-in-one`, `android-phone`, `ap`, `ap-2`, `ap-group`, `ap7650-v1-2`, `ap8635-e`, `ap8635-e-eu-1-20`, `ap8635-e-v1-2`, `ap8635-i-v1-2`, `ap8668-e`, `ap9635-v2-2`, `ap9665-v1-2`, `ap9670-v2`, `ap9770-v1`, `ap9788-v1`, `beam-bridge-7`, `beam-bridge-7-v1`, `block-blue`
  - Search: `node scripts/query-catalog.mjs search-assets products <keyword> 25`
- **Illustrations (180)** — Sample slugs: `300-160`, `account`, `account-error`, `account-level`, `account-manage`, `account-success`, `adaptive-wlan-optimization`, `add-controller`, `add-controller-2`, `add-controller-failed`, `add-controller-success`, `add-device`, `add-hardware-failed`, `add-linkage`, `add-linkage-2` (all SVG slugs support `<SIllustration animated />` via `OMADA_ANIMATED_ILLUSTRATIONS`)
  - Search: `node scripts/query-catalog.mjs search-assets illustrations <keyword> 25`
- **Client Icons (275)** — Sample slugs: `1-port`, `2-port`, `4-port`, `8-port`, `ac`, `access-control-system`, `air-conditioner`, `air-conditioner-compa`, `air-conditioner-companion`, `air-conditioning-companion`, `air-cooler`, `air-purifier`, `alarm`, `android`, `android-phone`
  - Search: `node scripts/query-catalog.mjs search-assets clients <keyword> 25`
- **Brand Assets (47)** — Slugs: `left-aligned-en-mode-dark`, `left-aligned-en-mode-light`, `login-card-sidebar-about`, `oauth-alipay`, `oauth-amazon`, `oauth-baidu`, `oauth-china-mobile`, `oauth-china-telecom`, `oauth-china-unicom`, `oauth-dingtalk`, `oauth-discord`, `oauth-dribbble`, `oauth-facebook`, `oauth-feishu`, `oauth-figma`, `oauth-figma-2`, `oauth-gitee`, `oauth-github`, `oauth-gitlab`, `oauth-google`, `oauth-huawei`, `oauth-hugging-face`, `oauth-instagram`, `oauth-line`, `oauth-linkedin`, `oauth-medium`, `oauth-microsoft`, `oauth-microsoft-2`, `oauth-notion`, `oauth-qq`, `oauth-slack`, `oauth-spotify`, `oauth-tiktok`, `oauth-twitch`, `oauth-wechat`, `oauth-wecom`, `oauth-weibo`, `oauth-x`, `oauth-yahoo`, `omada-logo`, `omada-logo-2`, `omada-logo-3`, `omada-logo-pro`, `omada-logo-pro-2`, `omada-pro`, `omada-qr-code`, `vigi-qr-code`
- **Generic Topology Symbols & Online SKU Resolver** — `OMADA_GENERIC_TOPOLOGY_ICONS` (18 vendor-neutral `currentColor` SVGs), `resolveOmadaProductSlug(sku)`, `resolveOmadaOnlineModelUrl(sku, theme)` (`https://assets.omada.ink`)
