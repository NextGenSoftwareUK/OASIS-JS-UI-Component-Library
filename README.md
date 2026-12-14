# @oasisomniverse/js — OASIS JavaScript UI Component Library

The vanilla JavaScript UI component library for the [OASIS Platform](https://oasisomniverse.one). Drop 126 pre-built components into any website or web app to integrate avatar SSO, karma, NFTs, quests, map, seeds, messaging, OApps, providers and more — no framework required.

[![npm](https://img.shields.io/npm/v/@oasisomniverse/js)](https://www.npmjs.com/package/@oasisomniverse/js)
[![Live Demo](https://img.shields.io/badge/demo-live-brightgreen)](https://oportal.oasisomniverse.one)

## Install

```bash
npm install @oasisomniverse/js
```

The package is ES-module only and ships its source, with no bundle. Import it from an ES module (a browser
`<script type="module">`, a bundler, or Node with a DOM) through its package entry:

```js
import { OasisLogin } from '@oasisomniverse/js';
```

- `require('@oasisomniverse/js')` is not supported: there is no CommonJS build.
- There are no per-widget subpaths such as `@oasisomniverse/js/widgets/login`. Import the named class from the
  package entry; the entry loads `escape.js` first, which every widget needs.
- The only other export is `@oasisomniverse/js/messaging` (see Offline-first messaging below).
- The widgets use the browser DOM and `window` when imported, so import them in a browser, or after a DOM
  such as jsdom has set `window`, `document` and `customElements`.

Or via CDN, with no build step (registers every widget on `window`):

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@oasisomniverse/js/src/index.js"></script>
```

## Basic Usage

```js
import { OasisLogin, OasisKarmaToast } from '@oasisomniverse/js';

// Mount a login widget into a container element
const login = new OasisLogin({
  container: document.querySelector('#login-container'),
  apiUrl: 'https://api.web4.oasisomniverse.one',
  onSuccess: (session) => console.log('Logged in:', session)
});
login.open();

// Show a karma toast notification
OasisKarmaToast.show({ message: 'Quest completed', amount: 150 });
```

---

## Component Reference

All components accept an `apiUrl` option that defaults to `https://api.web4.oasisomniverse.one`. Callbacks are always optional.

### Auth & Identity

#### `OasisLogin`

Avatar login popup widget.

```js
const login = new OasisLogin({
  container,   // optional HTMLElement — mounts inline instead of as a popup
  apiUrl,      // string
  onSuccess,   // (session: { avatarId, username, karma }) => void
  onClose      // () => void
});

login.open();    // show as popup
login.close();   // dismiss
login.destroy(); // remove from DOM
```

| Option | Type | Default | Description |
|---|---|---|---|
| `container` | `HTMLElement` | — | Mount inline instead of as a floating popup |
| `apiUrl` | `string` | `'https://api.web4.oasisomniverse.one'` | OASIS API base URL |
| `onSuccess` | `function` | `null` | Called with session object on successful login |
| `onClose` | `function` | `null` | Called when the popup is dismissed |

---

#### `OasisSignup`

New avatar registration popup.

```js
const signup = new OasisSignup({
  apiUrl,
  onSuccess, // (data) => void
  onClose
});
signup.open();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `apiUrl` | `string` | `'https://api.web4.oasisomniverse.one'` | OASIS API base URL |
| `onSuccess` | `function` | `null` | Called with new avatar data on registration |
| `onClose` | `function` | `null` | Called when the popup is dismissed |

---

#### `OasisAvatarConnect`

Login/logout toggle chip — mounts into your nav bar and manages session state automatically.

```js
const ac = new OasisAvatarConnect({
  container: document.querySelector('#nav-auth'),
  apiUrl,
  sessionKey, // localStorage key for session persistence
  onLogin,    // (session) => void
  onLogout    // () => void
});

ac.destroy(); // remove from DOM
```

| Option | Type | Default | Description |
|---|---|---|---|
| `container` | `HTMLElement` | **required** | Element to mount the chip into |
| `apiUrl` | `string` | `'https://api.web4.oasisomniverse.one'` | OASIS API base URL |
| `sessionKey` | `string` | `'oasis_session'` | sessionStorage key used to persist login state |
| `onLogin` | `function` | `null` | Called with session object after login |
| `onLogout` | `function` | `null` | Called after logout |

---

#### `OasisForgotPassword`

Password reset request popup.

```js
const fp = new OasisForgotPassword({ apiUrl, onClose });
fp.open();
```

---

#### `OasisResetPassword`

Password reset form — typically opened from a link in a reset email.

```js
const rp = new OasisResetPassword({ apiUrl, token, onSuccess, onClose });
rp.open();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `token` | `string` | **required** | Reset token from the email link |

---

#### `OasisVerifyEmail`

Email verification confirmation widget.

```js
const ve = new OasisVerifyEmail({ apiUrl, token, onSuccess });
ve.open();
```

---

#### `OasisSearchAvatars`

Search the OASIS avatar directory.

```js
const sa = new OasisSearchAvatars({ apiUrl, onSelect });
sa.open();
```

| Option | Type | Description |
|---|---|---|
| `onSelect` | `(avatar) => void` | Called when the user picks an avatar from results |

---

#### `OasisSendInvite` / `OasisAcceptInvite`

Send or accept a Seeds-based invite.

```js
new OasisSendInvite({ apiUrl, onSuccess }).open();
new OasisAcceptInvite({ apiUrl, inviteCode, onSuccess }).open();
```

---

### Avatar

#### `OasisAvatarProfile`

View the current avatar's full profile.

```js
new OasisAvatarProfile({ apiUrl, avatarId, onClose }).open();
```

| Option | Type | Description |
|---|---|---|
| `avatarId` | `string` | Avatar to display — defaults to logged-in user |

---

#### `OasisViewAvatar`

Read-only avatar card for any avatar.

```js
new OasisViewAvatar({ apiUrl, avatarId }).open();
```

---

#### `OasisEditAvatar`

Edit the logged-in avatar's profile fields.

```js
new OasisEditAvatar({ apiUrl, onSuccess, onClose }).open();
```

---

#### `OasisViewAvatarKarma`

Karma breakdown for an avatar.

```js
new OasisViewAvatarKarma({ apiUrl, avatarId }).open();
```

---

### Karma

#### `OasisKarmaToast`

Static singleton — shows a floating toast notification.

```js
OasisKarmaToast.show({
  message: 'Quest completed',  // string — reason text shown below the amount
  amount: 150                  // number — karma delta (positive or negative)
});
```

| Option | Type | Description |
|---|---|---|
| `message` | `string` | Reason text displayed below the karma amount |
| `amount` | `number` | Karma delta — positive values shown in cyan, negative in red |

---

#### `OasisKarmaPanel`

Full karma dashboard for the logged-in avatar.

```js
new OasisKarmaPanel({ apiUrl, onClose }).open();
```

---

### Map

#### `OasisMap`

Interactive 3D globe with holon and quest overlays.

```js
new OasisMap({ apiUrl, onClose }).open();
```

---

#### `OasisViewGlobal3DMap`

Read-only global map view.

```js
new OasisViewGlobal3DMap({ apiUrl }).open();
```

---

### NFT

#### `OasisNFT`

View and manage a single NFT.

```js
new OasisNFT({ apiUrl, nftId, onClose }).open();
```

#### `OasisPurchaseNFT`

NFT purchase flow.

```js
new OasisPurchaseNFT({ apiUrl, nftId, onSuccess, onClose }).open();
```

---

### OApp

#### `OasisCreateOApp`

Step-by-step OApp creation wizard.

```js
new OasisCreateOApp({ apiUrl, onSuccess, onClose }).open();
```

#### `OasisLaunchOApp`

Launch an installed OApp.

```js
new OasisLaunchOApp({ apiUrl, oappId, onClose }).open();
```

---

### Seeds

#### `OasisSeeds`

Seeds wallet overview for the logged-in avatar.

```js
new OasisSeeds({ apiUrl, onClose }).open();
```

#### `OasisPayWithSeeds`

Seeds payment flow.

```js
new OasisPayWithSeeds({ apiUrl, amount, recipientId, onSuccess, onClose }).open();
```

---

### Common UI

#### `OasisModal`

Reusable modal wrapper — used internally by all popup components, but also available directly.

```js
const modal = new OasisModal({
  title,        // string
  content,      // string — inner HTML
  accentColor,  // string — CSS colour for the header accent
  onClose       // () => void
});

modal.open();
modal.close();
modal.destroy();
```

| Option | Type | Default | Description |
|---|---|---|---|
| `title` | `string` | `''` | Modal header title text |
| `content` | `string` | `''` | Inner HTML content of the modal body |
| `accentColor` | `string` | `'#00c8ff'` | Colour applied to the header accent bar |
| `onClose` | `function` | `null` | Called when the modal is dismissed |

---

#### `OasisNavBar`

Top navigation bar with avatar connect chip, karma display and menu links.

```js
new OasisNavBar({
  container: document.querySelector('#header'),
  apiUrl,
  links: [{ label: 'Map', href: '/map' }]
}).mount();
```

---

#### `OasisSideNav`

Collapsible side navigation panel.

```js
new OasisSideNav({ container, links }).mount();
```

---

#### `OasisSettings`

User settings panel (provider, theme, notifications).

```js
new OasisSettings({ apiUrl, onClose }).open();
```

---

#### `OasisWallet`

Multi-chain wallet overview for the logged-in avatar.

```js
new OasisWallet({ apiUrl, onClose }).open();
```

---

#### `OasisHyperDrive`

Distributed file system browser.

```js
new OasisHyperDrive({ apiUrl, onClose }).open();
```

---

#### `OasisStarField`

Animated star field background — attach to any container.

```js
new OasisStarField({ container: document.body }).mount();
```

---

#### `OasisComingSoon`

Placeholder widget for features not yet live.

```js
new OasisComingSoon({ container, label: 'Quests' }).mount();
```

---

## Escaping of API data

Every widget shows API data (names, emails, descriptions, NFT names, messages) as text: each value placed into markup
goes through `oasisEscapeHtml(value)` from `src/escape.js`, which `src/index.js` loads first. If you load widget files
one by one, load `escape.js` before them. `OasisModal`'s `content` option and `setContent(html)` are the APIs that take
markup, so escape any API data you put in them with `oasisEscapeHtml` (also exported by name from the package).
`npm test` fails when a widget puts an unescaped value into `innerHTML`, `outerHTML`, `insertAdjacentHTML` or
`setContent`, or feeds one of them anything other than a template or string literal (concatenation, a property, a
call). A sink that takes integrator markup on purpose is marked with a `// oasis-trusted-html: <reason>` comment.

Ids placed into request paths go through `oasisPathSegment(id)` (also in `src/escape.js`), which percent-encodes the id
and refuses an empty id, `.`, `..` or one containing `/` or `\` once decoded, so an id from the API or a link cannot move
the request to another route. Query values go through `encodeURIComponent`. `npm test` checks every widget request URL.

## Building

The widgets ship as source, with no bundle: each file in `src/` registers its class on `window`, and `src/package.json`
marks the folder as ES modules.
`npm run build` regenerates `src/index.esm.js` (the named exports for `import { OasisLogin } from '@oasisomniverse/js'`)
from the widget list in `src/index.js`. `npm test` fails if it is out of date or a widget is missing from `src/index.js`.

## Full Component List

| Group | Components |
|---|---|
| **Auth & Identity** | AcceptInvite, AvatarConnect, ForgotPassword, Login, ResetPassword, SearchAvatar, SearchAvatars, SendInvite, Signup, VerifyEmail |
| **Avatar** | AvatarProfile, AvatarWallet, EditAvatar, SearchProfiles, ViewAchievements, ViewAvatar, ViewAvatarKarma, ViewLeagues, ViewOrganizations, ViewTournaments |
| **Data Screen** | ActivityPub, AddData, EOSIO, Ethereum, Holochain, IPFS, LoadData, ManageData, MongoDB, Neo4j, OffChainManagement, SearchData, Solana, Solid, SQLite, ThreeFold |
| **Eggs** | Eggs, ManageEggs, SearchEggs, ViewEggs |
| **Game** | Game |
| **Karma** | KarmaPanel, KarmaToast, SearchKarma, ViewKarma, VoteKarma |
| **Map** | Add2DObjectToMap, Add3DObjectToMap, AddQuestToMap, DownloadMap, ManageMap, Map, PlotRouteOnMap, SearchMap, ViewGlobal3DMap, ViewHalonsOnMap, ViewOAppOnMap, ViewQuestOnMap |
| **Messages** | MenuMessage, Message, MessageContacts, Messaging |
| **Mission** | ManageMission, Mission, SearchMission, ViewMission |
| **NFT** | ContactPopupNFT, ManageNFT, NFT, PurchaseNFT, PurchaseVirtualLandNFT, SearchNFT, ViewNFT |
| **OApp** | CreateOApp, DeployOApp, DownloadOApp, EditOApp, InstallOApp, LaunchOApp, ManageOApp, OApp, SearchOApp |
| **Providers** | CompareProviderSpeeds, CrossChainManagement, ManageAutoFailover, ManageAutoReplication, ManageLoadBalancing, ManageProviders, ProviderDropdown, Providers, SearchProviders, SeedsProvider, ViewProviderStats, ViewProviders |
| **Quest** | ManageQuest, Quest, SearchQuest, ViewQuest |
| **Seeds** | DonateSeeds, ManageSeeds, PayWithSeeds, RewardSeeds, SearchSeeds, Seeds, ViewSeeds |
| **Common UI** | ComingSoon, Confirmation, Contact, HyperDrive, NavBar, ONET, ONODE, OasisModal, Settings, SideNav, StarField, Wallet |

---

## Dark Space Design System

The OASIS component library ships with the **Dark Space** design system — a deep-space aesthetic built for the OASIS Omniverse:

- **Background**: near-black (`#0a0d14`) with subtle nebula gradients
- **Primary accent**: electric cyan (`#00c8ff`)
- **Typography**: [Orbitron](https://fonts.google.com/specimen/Orbitron) for headings, [Rajdhani](https://fonts.google.com/specimen/Rajdhani) for body text
- **Text**: always bright (`#e0f0ff` / `#fff`) — never dim or faded
- **Borders**: translucent cyan (`rgba(0,200,255,0.2)`)
- **Cards**: glassy dark panels with `backdrop-filter: blur`

All CSS custom properties are exposed on `:root` so you can theme components for your own OAPP:

```css
:root {
  --oasis-bg: #0a0d14;
  --oasis-accent: #00c8ff;
  --oasis-text: #e0f0ff;
  --oasis-border: rgba(0, 200, 255, 0.2);
}
```

---

## Live Demo

**[oportal.oasisomniverse.one](https://oportal.oasisomniverse.one)** — the JS OPORTAL running all 126 components live.

## Links

- [GitHub](https://github.com/NextGenSoftwareUK/OASIS-JS-UI-Component-Library)
- [npm](https://www.npmjs.com/package/@oasisomniverse/js)
- [OASIS API Docs](https://oasis-web4.gitbook.io/oasis-web4-docs/)
- [Developer Portal](https://oportal.oasisomniverse.one)
- [OASIS Platform](https://oasisomniverse.one)

## Offline-first messaging

Complete chat for any signed-in avatar (OASIS SSO / HerzID): conversations, groups, delivery and read receipts,
typing, an offline banner, and a message outbox that sends when the network returns. Powered by
`@oasisomniverse/web4-api/messaging` (>= 2.1.0).

```html
<oasis-messaging theme="oasis" id="chat"></oasis-messaging>
<oasis-chat-widget position="bottom-right" id="widget"></oasis-chat-widget>
<script type="module">
  import '@oasisomniverse/js/messaging';
  document.getElementById('chat').client = oasis;    // signed-in OASISClient
  document.getElementById('widget').client = oasis;
</script>
```
Needs `@oasisomniverse/web4-api` >= 2.1.0 (separate entry, so the main bundle keeps its zero-dependency style).

Theme with CSS variables: `--oasis-chat-bg`, `--oasis-chat-fg`, `--oasis-chat-accent`, `--oasis-chat-muted`,
`--oasis-chat-bubble-own`, `--oasis-chat-bubble-other`, `--oasis-chat-border` (or `theme="oasis|dark|light"`).
