# EcoColeta — UX Specification

## Design Direction

### Color Palette (provided)
- Primary Dark: #2E7D32 (navbar, titles, highlights)
- Primary: #4CAF50 (buttons, icons, markers)
- Primary Light: #81C784 (borders, badges)
- Primary BG: #E8F5E9 (card backgrounds)
- Secondary: #8D6E63 (secondary buttons)
- Secondary Light: #A1887F (hover/press states)
- Secondary BG: #EFEBE9 (login background)
- Text Primary: #263238
- Text Secondary: #546E7A
- Danger: #E53935
- Surface: #FFFFFF
- Background: #F5F5F5 (light gray app background)

### Theme
Light theme — nature/eco aesthetic. Warm whites and greens, not dark mode.

### Typography
- Display/Heading: **Nunito** (Google Font) — Bold/ExtraBold, 24-32px
- Body: **Nunito** Regular/SemiBold, 16px
- Caption: **Nunito** Regular, 12-14px
- All text colors use #263238 (primary) or #546E7A (secondary), never pure black.

### Backgrounds & Surfaces
- App background: #F5F5F5
- Cards: #FFFFFF with subtle shadow (elevation 2), border-radius 12px
- Admin cards: #E8F5E9 background with #81C784 left border accent
- Login screen background: #EFEBE9

---

## Screens

### 1. MapScreen (Tab: "Mapa")
**Purpose:** Full-screen map showing collection points as markers. Primary discovery interface.

**Layout:**
- Full-screen `MapView` (react-native-maps) filling the area below the tab bar
- Floating search radius pill at top: shows current radius (e.g., "Raio: 5 km"), tappable to cycle through 1/5/10/25/50 km
- Floating "My Location" FAB (bottom-right, above tab bar): #4CAF50 background, white crosshair icon. Requests location permission if not granted, then centers map on user and fetches nearby points via `GET /api/public/pontos/proximos`
- Green (#4CAF50) map markers for each point. Marker callout shows point name + accepted types as small badges
- Tapping a callout → push PointDetailScreen
- On first load: attempt to get user location. If granted, fetch nearby points. If denied, fetch all points via `GET /api/public/pontos` and center map on Brazil (-14.235, -51.925, zoom ~4)
- Filter chip row (horizontal scroll) just below the radius pill: one chip per TipoEletronico (fetched from `GET /api/public/tipos-eletronicos`). Chips are #E8F5E9 bg / #2E7D32 text when inactive, #4CAF50 bg / white text when active. Selecting chips filters markers client-side by `tiposAceitos`

**Key UI Elements:**
- MapView with custom green markers
- Floating radius pill (translucent white bg, #2E7D32 text)
- Filter chips (horizontal FlatList)
- My Location FAB
- Marker callouts

---

### 2. ListScreen (Tab: "Lista")
**Purpose:** Scrollable list of collection points with search and filter capabilities.

**Layout:**
- Header: #2E7D32 background, title "Pontos de Coleta" in white Nunito Bold
- Search bar below header: rounded input with search icon, filters list by point name or address (client-side)
- Filter chip row: same TipoEletronico chips as MapScreen, horizontal scroll
- List of point cards (FlatList):
  - Each card: white bg, rounded 12px, subtle shadow
  - Left: green (#4CAF50) location pin icon
  - Content: Point name (Nunito SemiBold 16px #263238), address below (14px #546E7A), accepted types as small #81C784 badges with #2E7D32 text
  - Right: chevron icon
  - Tap → push PointDetailScreen
- Pull-to-refresh to reload points
- Empty state: illustration placeholder + "Nenhum ponto encontrado" message
- Loading state: skeleton shimmer cards (3-4 placeholder cards)

**Data:** `GET /api/public/pontos` on mount + `GET /api/public/tipos-eletronicos` for filter chips.

---

### 3. PointDetailScreen (Stack push from Map or List)
**Purpose:** Full details of a single collection point.

**Layout:**
- Back arrow in header, header bg #2E7D32, title = point name (white)
- Hero mini-map (height ~200px) showing single marker at point's lat/lng. Map is interactive but small.
- Below map, white card with rounded top corners overlapping map slightly:
  - Point name: Nunito Bold 22px #263238
  - Address: with map-pin icon, #546E7A, 16px
  - Horário de Funcionamento: with clock icon, #546E7A
  - Telefone: with phone icon, #546E7A. Tappable → opens phone dialer via `Linking.openURL('tel:...')`
  - Section "Tipos Aceitos": grid/wrap of badges, each #E8F5E9 bg with #2E7D32 text, showing each accepted type
- Bottom action bar: "Como Chegar" button (#4CAF50, white text) → opens native maps app with directions to the point coordinates

**Data:** `GET /api/public/pontos/{id}` on mount (pass id as route param).

---

### 4. SettingsScreen (Tab: "Config")
**Purpose:** App settings and admin access entry point.

**Layout:**
- Header: #2E7D32 background, title "Configurações" in white
- Section "Busca por Proximidade":
  - Slider or segmented control for default search radius (1, 5, 10, 25, 50 km). Stored in AsyncStorage. Default: 5 km.
- Section "Administração":
  - If NOT logged in as admin: Card with lock icon, "Área Administrativa" title, "Acesse o painel de gerenciamento" subtitle, "Entrar" button (#8D6E63 bg, white text) → push AdminLoginScreen
  - If logged in as admin: Card showing "Logado como {username}", "Painel Admin" button (#4CAF50) → push AdminDashboardScreen, "Sair" button (#E53935, outlined) → clears token from SecureStore, updates AdminAuthContext state
- Section "Sobre":
  - App version, brief description "EcoColeta — Encontre pontos de coleta de lixo eletrônico"

**State:** AdminAuthContext provides `isAdminAuthenticated`, `adminUsername`, `adminToken`, `login`, `logout`.

---

### 5. AdminLoginScreen (Stack push from Settings)
**Purpose:** Admin authentication.

**Layout:**
- Background: #EFEBE9
- Centered card (white, rounded 16px, shadow):
  - EcoColeta logo/icon at top (green leaf icon or app name in Nunito ExtraBold #2E7D32)
  - Title: "Login Administrativo" Nunito Bold 20px #263238
  - Username input: floating label, outlined, focus border #4CAF50
  - Password input: floating label, outlined, secure entry toggle, focus border #4CAF50
  - Error message area: red #E53935 text, shown on failed login
  - "Entrar" button: full width, #4CAF50 bg, white text, loading spinner when submitting
  - "Voltar" text button below: #546E7A
- On successful login: store token in expo-secure-store, update AdminAuthContext, pop back to SettingsScreen (which now shows admin options)

**API:** `POST /api/auth/login` with `{username, password}` → receives `{token, type, username, role}`.

---

### 6. AdminDashboardScreen (Stack push from Settings)
**Purpose:** Admin hub with navigation to management screens.

**Layout:**
- Header: #2E7D32, title "Painel Admin", back arrow, logout icon button (top-right) → confirms logout
- Two large cards:
  - "Pontos de Coleta" card: #E8F5E9 bg, green map-pin icon, count of total points, "Gerenciar" subtitle. Tap → push AdminPointsScreen
  - "Tipos de Eletrônicos" card: #E8F5E9 bg, green category icon, count of total types, "Gerenciar" subtitle. Tap → push AdminCategoriesScreen
- Cards have press animation (scale 0.97)

**Data:** Fetch `GET /api/public/pontos` and `GET /api/public/tipos-eletronicos` to show counts.

---

### 7. AdminPointsScreen (Stack push from Dashboard)
**Purpose:** List all points with create/edit/delete capabilities.

**Layout:**
- Header: #2E7D32, title "Pontos de Coleta", back arrow
- FAB (bottom-right): "+" icon, #4CAF50 bg → push AdminPointFormScreen (create mode)
- List of point cards (FlatList):
  - Each card: white bg, rounded 12px
  - Point name (bold), address (secondary), ativo status badge (#81C784 "Ativo" or #E53935 "Inativo")
  - Swipe actions or icon buttons: Edit (pencil, #4CAF50) → push AdminPointFormScreen with point data, Delete (trash, #E53935) → confirmation dialog → `DELETE /api/admin/pontos/{id}`
- Pull-to-refresh
- Loading: skeleton shimmer

**Data:** `GET /api/public/pontos` (shows all, including inactive if the endpoint returns them; otherwise admin sees active only).

---

### 8. AdminPointFormScreen (Stack push from AdminPoints)
**Purpose:** Create or edit a collection point.

**Layout:**
- Header: #2E7D32, title "Novo Ponto" or "Editar Ponto", back arrow
- ScrollView with form fields:
  - Nome: text input, required
  - Endereço: text input, required
  - Latitude: numeric input, required
  - Longitude: numeric input, required
  - "Usar Localização Atual" button (#8D6E63, outlined) → fills lat/lng from device GPS
  - Horário de Funcionamento: text input (e.g., "Seg-Sex 8h-18h")
  - Telefone: text input, phone keyboard
  - Tipos Aceitos: multi-select chips from TipoEletronico list. Each chip toggleable. Selected = #4CAF50 bg/white text, unselected = #E8F5E9 bg/#2E7D32 text
  - Ativo: toggle switch, default true
- Bottom: "Salvar" button full-width #4CAF50, loading state
- Validation: required fields highlighted with #E53935 border + error text on submit
- On save: `POST /api/admin/pontos` (create) or `PUT /api/admin/pontos/{id}` (edit) with Bearer token. On success, pop back to AdminPointsScreen.

**Data:** `GET /api/public/tipos-eletronicos` for the multi-select chips.

---

### 9. AdminCategoriesScreen (Stack push from Dashboard)
**Purpose:** Manage electronic types (categories).

**Layout:**
- Header: #2E7D32, title "Tipos de Eletrônicos", back arrow
- "Adicionar Tipo" section at top: inline form with nome, descrição, ícone text inputs + "Adicionar" button (#4CAF50). Compact row layout.
- List of type cards:
  - Each card: white bg, rounded 12px, icon (if available), nome (bold), descrição (secondary)
  - Delete icon button (#E53935) on each card → confirmation dialog → `DELETE /api/admin/tipos-eletronicos/{id}`
- Pull-to-refresh
- Loading: skeleton shimmer

**Data:** `GET /api/public/tipos-eletronicos` on mount. Create via `POST /api/admin/tipos-eletronicos`, delete via `DELETE /api/admin/tipos-eletronicos/{id}`, both with Bearer token.

---

## Navigation

### Structure

```
app/
  _layout.tsx              → Root Stack (wraps AdminAuthProvider, loads fonts)
  tabs/
    _layout.tsx            → Bottom Tabs layout (3 tabs)
    map.tsx                → MapScreen (tab: "Mapa", icon: map)
    list.tsx               → ListScreen (tab: "Lista", icon: list)
    settings.tsx           → SettingsScreen (tab: "Config", icon: settings-cog)
  point/
    [id]/
      index.tsx            → PointDetailScreen
  admin/
    login.tsx              → AdminLoginScreen
    dashboard.tsx          → AdminDashboardScreen
    points.tsx             → AdminPointsScreen
    point-form.tsx         → AdminPointFormScreen (receives optional pointId param)
    categories.tsx         → AdminCategoriesScreen
```

### Tab Bar
- 3 tabs: Mapa, Lista, Config
- Tab bar background: white, top border #E0E0E0
- Active tab icon/label: #4CAF50
- Inactive tab icon/label: #546E7A
- Icons: map-marker (Mapa), format-list-bulleted (Lista), cog (Config) — MaterialCommunityIcons

### Navigation Flows

**Public user:**
1. App opens → tabs/map (default tab)
2. Tap marker callout on map → push point/[id]
3. Tap card on list → push point/[id]
4. On PointDetail, tap "Como Chegar" → opens external maps app
5. On PointDetail, tap phone → opens dialer
6. Switch to Config tab → adjust radius

**Admin login:**
1. Config tab → tap "Entrar" → push admin/login
2. Enter credentials → submit → on success, token stored in SecureStore, AdminAuthContext updates, screen pops back to Config tab
3. Config tab now shows admin options → tap "Painel Admin" → push admin/dashboard

**Admin management:**
1. Dashboard → tap "Pontos de Coleta" → push admin/points
2. AdminPoints → tap FAB → push admin/point-form (create mode)
3. AdminPoints → tap edit on a point → push admin/point-form?pointId={id} (edit mode)
4. AdminPoints → tap delete → confirmation alert → API call → refresh list
5. Dashboard → tap "Tipos de Eletrônicos" → push admin/categories
6. AdminCategories → fill inline form → tap "Adicionar" → API call → refresh list
7. AdminCategories → tap delete → confirmation alert → API call → refresh list

**Admin logout:**
- From Dashboard header logout icon OR from Config tab "Sair" button → clear token from SecureStore, reset AdminAuthContext, navigate back to Config tab

### Auth Model (Admin only)
- NO user registration. Admin login only via `POST /api/auth/login`.
- AdminAuthContext (not the standard AuthProvider pattern since there's no user signup):
  - State: `adminToken`, `adminUsername`, `isAdminAuthenticated`, `isLoading`
  - On app start: check SecureStore for saved token. If found, set authenticated (no /me endpoint exists, so trust the stored token; if a 401 occurs on any admin call, clear token and set unauthenticated).
  - `login(username, password)`: calls API, stores token, updates state
  - `logout()`: clears SecureStore, resets state
- Admin screens (admin/*) check `isAdminAuthenticated` — if not authenticated and user navigates directly, redirect to admin/login.
- The admin/login screen does NOT use layout-guard redirects (since this is not the standard auth pattern). Instead, on successful login, it imperatively pops/navigates back since admin login is an event-driven action from Settings.

---

## Animation & Motion

- **Screen transitions:** Default stack slide-from-right for pushed screens
- **Tab transitions:** Subtle cross-fade
- **Button press:** Scale 0.97 with spring config, haptic feedback (light) on iOS/Android
- **List items:** Fade-in on mount (staggered 50ms per item)
- **Loading:** Skeleton shimmer placeholders matching card layout
- **Map markers:** Drop animation on load (if supported by react-native-maps)
- **Filter chips:** Background color transition on select/deselect
- **FAB:** Scale-in animation on screen mount
- **Delete confirmation:** Alert.alert (native dialog)
- **Pull-to-refresh:** Native RefreshControl with #4CAF50 tint
- Respect reduced motion preferences

---

## Component Standards

- **Buttons:** Solid fill (#4CAF50 primary, #8D6E63 secondary, #E53935 danger), press animation, loading spinner state, disabled opacity 0.5
- **Inputs:** Outlined style, floating labels, focus border #4CAF50, error border #E53935 with error text below
- **Cards:** White bg, rounded 12px, elevation 2 shadow, press animation for tappable cards
- **Badges/Chips:** Rounded 16px, small padding, #E8F5E9 bg / #2E7D32 text (inactive), #4CAF50 bg / white text (active)
- **Map markers:** Custom green (#4CAF50) pin markers
- **Lists:** FlatList with keyExtractor on `id`, pull-to-refresh
- **Empty states:** Centered icon + message text
- **Error states:** Red text + retry button
- **Spacing:** 8pt grid. Padding: 16px screen edges, 12px card internal, 8px between chips
- **Border radius:** cards 12px, buttons 8px, chips 16px, inputs 8px
- **Accessibility:** Touch targets 44pt+, accessible labels on all interactive elements, contrast ratios maintained per palette
