# Bootstrap Mobile Navbar - Quick Guide

## 🚀 Avant/Après en 30 secondes

### AVANT (CSS Grid)
```html
<div class="mobile-nav-container">
    <a class="mobile-nav-item">...</a>
    <a class="mobile-nav-item">...</a>
</div>
```

```css
.mobile-nav-container {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.5rem;
}
```

### APRÈS (Bootstrap)
```html
<div class="mobile-nav-container row g-2">
    <div class="col-3 d-flex justify-content-center align-items-center">
        <a class="mobile-nav-item">...</a>
    </div>
    <!-- x4 -->
</div>
```

```css
.mobile-nav-container {
    display: flex;
    padding: 0.75rem 0;
}
```

---

## 📐 Bootstrap Classes Essentielles

| Classe | Signification | Valeur |
|--------|---|---|
| `row` | Conteneur grille | - |
| `col-3` | 1/4 de largeur | 25% (3/12) |
| `g-2` | Gap entre colonnes | 0.5rem |
| `d-flex` | display: flex | - |
| `justify-content-center` | Centre horizontal | - |
| `align-items-center` | Centre vertical | - |
| `px-1` | Padding horizontal | 0.25rem |
| `w-100` | width: 100% | - |
| `h-100` | height: 100% | - |
| `m-0` | margin: 0 | - |

---

## 🎯 4 Colonnes = col-3

```
Bootstrap Grid = 12 colonnes
12 ÷ 4 icônes = 3 colonnes par icône (= 25%)

<div class="col-3">  <!-- 12/4 = 3 -->
    <!-- 25% de largeur -->
</div>
```

---

## 📱 Responsive Behavior

### Desktop (≥992px)
- Mobile navbar: ❌ Caché
- Top navbar: ✅ Visible

### Tablet (577-991px)
- Mobile navbar: ✅ Visible avec col-3
- Icônes: 4 colonnes, hauteur 60px, gap 0.5rem

### Mobile (≤576px)
- Mobile navbar: ✅ Visible avec col-3
- Icônes: 4 colonnes, hauteur 55px, gap 0.4rem (via CSS)

---

## 🧬 Anatomie Complète

```html
<nav class="mobile-navbar" id="mobileNavbar">
    <!-- Conteneur Bootstrap avec classes -->
    <div class="mobile-nav-container row g-2 w-100 m-0 h-100">
        
        <!-- Colonne 1: Home -->
        <div class="col-3 d-flex justify-content-center align-items-center px-1">
            <a href="#home" class="mobile-nav-item" data-tooltip="Home">
                <i class="fas fa-home"></i>
            </a>
        </div>
        
        <!-- Colonne 2: Features -->
        <div class="col-3 d-flex justify-content-center align-items-center px-1">
            <a href="#features" class="mobile-nav-item" data-tooltip="Features">
                <i class="fas fa-sparkles"></i>
            </a>
        </div>
        
        <!-- Colonne 3: Products -->
        <div class="col-3 d-flex justify-content-center align-items-center px-1">
            <a href="#products" class="mobile-nav-item" data-tooltip="Products">
                <i class="fas fa-cube"></i>
            </a>
        </div>
        
        <!-- Colonne 4: Contact -->
        <div class="col-3 d-flex justify-content-center align-items-center px-1">
            <a href="#contact" class="mobile-nav-item" data-tooltip="Contact">
                <i class="fas fa-envelope"></i>
            </a>
        </div>
    </div>
</nav>
```

---

## 🎨 Structure Visuelle

```
<nav> (fixed bottom, z-index 1000)
│
└─ <div class="row g-2">  (Bootstrap container)
   ├─ <div class="col-3">  (25% - 4 colonnes)
   │  └─ <a class="mobile-nav-item">  (Icône)
   │
   ├─ <div class="col-3">  (25%)
   │  └─ <a class="mobile-nav-item">  (Icône)
   │
   ├─ <div class="col-3">  (25%)
   │  └─ <a class="mobile-nav-item">  (Icône)
   │
   └─ <div class="col-3">  (25%)
      └─ <a class="mobile-nav-item">  (Icône)
```

---

## ⚙️ CSS Minimaliste

```css
/* Conteneur: Bootstrap gère la grille */
.mobile-nav-container {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.75rem 0;
}

/* Icônes: Flex pour centrage */
.mobile-nav-item {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 60px;
    max-width: 70px;
    cursor: pointer;
    /* Animations, transitions, etc... */
}
```

---

## 🔧 Modification: Ajouter une 5e Icône

**Option 1: Utiliser col-2.4 (non standard)**
```html
<div class="col-2.4 d-flex ...">
```

**Option 2: Mieux - Utiliser col-md-2.4 ou ratio**
```html
<div style="flex: 0 0 20%;" class="d-flex ...">
```

**Option 3: Recalculer avec Bootstrap md breakpoint**
```html
<!-- Sur mobile: 5 colonnes (col-2.4 custom) -->
<!-- Sur desktop: 4 colonnes (col-3) -->
<div class="col-md-3 col-3 d-flex ...">
```

---

## 🧪 Checklist de Test

- [ ] Desktop (≥992px): Mobile navbar caché
- [ ] Tablet (750px): 4 icônes bien espacées
- [ ] Mobile (375px): 4 icônes compactes
- [ ] Hover: Icon scale + lift + shadow
- [ ] Click: Ripple effect visible
- [ ] Active: Pulse animation
- [ ] Tooltip: Appears on hover
- [ ] Tooltip: Positionné correctement

---

## 💡 Avantages Bootstrap

| Avantage | Expliqué |
|----------|----------|
| **Standards** | Bootstrap = standard industrie (utilisé partout) |
| **Flexibilité** | Facile à modifier: col-3 → col-2 → col-4 |
| **Responsive** | Breakpoints intégrés (xs, sm, md, lg) |
| **Performance** | Identique à CSS Grid |
| **Maintenabilité** | Moins de CSS = Plus facile à maintenir |
| **Scalabilité** | Ajouter des icônes = modifier col-* |

---

## 📚 Ressources

- [Bootstrap Grid](https://getbootstrap.com/docs/5.3/layout/grid/)
- [Bootstrap Utilities](https://getbootstrap.com/docs/5.3/utilities/)
- [Bootstrap Breakpoints](https://getbootstrap.com/docs/5.3/layout/breakpoints/)

---

## 🎉 Résumé

✅ **4 colonnes Bootstrap** = `col-3` (25% chaque)  
✅ **Espacement** = `g-2` (0.5rem)  
✅ **Centrage** = `d-flex justify-content-center align-items-center`  
✅ **Responsive** = Intégré via media queries  
✅ **Animations** = Conservées intégralement  

**Résultat:** Navbar mobile élégant, maintenable, scalable! 🚀