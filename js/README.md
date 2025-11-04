# NeoSafi JavaScript Architecture

## 📁 Structure des Modules

```
js/
├── app.js                 # Point d'entrée principal
├── utils/                 # Utilitaires réutilisables
│   ├── config.js         # Configuration globale
│   ├── logger.js         # Système de logging
│   ├── dom.js            # Utilitaires DOM
│   ├── helpers.js        # Fonctions utilitaires
│   ├── storage.js        # Gestion du stockage local
│   └── validator.js      # Système de validation
├── modules/              # Modules fonctionnels
│   ├── payment.js        # Gestion des paiements
│   └── theme.js          # Gestion des thèmes
└── components/           # Composants réutilisables (futur)
```

## 🚀 Fonctionnalités

### ⚡ Performance
- **Lazy Loading** : Chargement différé des images et contenus
- **Debouncing/Throttling** : Optimisation des événements
- **Cache DOM** : Mise en cache des sélecteurs fréquents
- **Monitoring** : Surveillance des performances en temps réel

### 🎨 Gestion des Thèmes
- **Multi-thèmes** : Support light/dark avec extensibilité
- **Persistance** : Sauvegarde des préférences utilisateur
- **Transitions fluides** : Animations lors du changement
- **Détection système** : Respect des préférences OS

### 💳 Système de Paiement
- **Multi-méthodes** : Carte, PayPal, virement bancaire
- **Validation temps réel** : Vérification instantanée des champs
- **Formatage automatique** : Numéros de carte, dates, etc.
- **Gestion d'erreurs** : Messages d'erreur contextuels

### 🔧 Utilitaires
- **Logger avancé** : Niveaux de log, formatage, performance
- **Validation robuste** : Règles personnalisables, schémas
- **Stockage intelligent** : TTL, nettoyage automatique, API spécialisées
- **DOM optimisé** : Sélecteurs cachés, manipulation fluide

## 📖 Utilisation

### Initialisation
```javascript
// L'application se lance automatiquement
// Accès aux modules via window.NeoSafiApp (mode debug)
const paymentModule = window.NeoSafiApp.getModule('payment');
const themeModule = window.NeoSafiApp.getModule('theme');
```

### Configuration
```javascript
// Modifier la configuration dans utils/config.js
export const CONFIG = {
    DEBUG: {
        ENABLED: true,
        LOG_LEVEL: 'info'
    },
    PAYMENT: {
        PROCESSING_DELAY: 2000
    }
    // ...
};
```

### Logging
```javascript
import logger from './utils/logger.js';

logger.info('Information message');
logger.error('Error message', errorObject);
logger.performance('Operation', async () => {
    // Code à mesurer
});
```

### Stockage
```javascript
import Storage from './utils/storage.js';

// API générale
Storage.set('key', 'value', 3600000); // TTL 1h
const value = Storage.get('key', 'default');

// API spécialisée
Storage.theme.set('dark');
Storage.preferences.set('language', 'fr');
Storage.cart.add({ id: 1, name: 'Product' });
```

### Validation
```javascript
import validator from './utils/validator.js';

// Validation simple
const result = validator.validate(email, 'required|email');

// Validation de formulaire
const formResult = validator.validateForm(form, {
    email: ['required', 'email'],
    password: ['required', 'minLength:8']
});
```

### DOM
```javascript
import DOM from './utils/dom.js';

// Sélection avec cache
const element = DOM.$('#myElement');
const elements = DOM.$$('.myClass');

// Manipulation
DOM.addClass(element, 'active');
DOM.scrollTo('#section');
DOM.delegate(parent, '.button', 'click', handler);
```

## 🔧 Développement

### Ajout d'un Module
1. Créer le fichier dans `modules/`
2. Étendre `EventEmitter` si nécessaire
3. Implémenter les méthodes `init()` et `cleanup()`
4. Enregistrer dans `app.js`

```javascript
// modules/mymodule.js
import { EventEmitter } from '../utils/helpers.js';

export class MyModule extends EventEmitter {
    constructor() {
        super();
        this.init();
    }

    async init() {
        // Initialisation
    }

    cleanup() {
        // Nettoyage
    }
}
```

### Ajout d'une Règle de Validation
```javascript
import validator from './utils/validator.js';

validator.addRule('custom', (value, param) => {
    // Logique de validation
    return isValid;
}, 'Message d\'erreur');
```

### Ajout d'un Thème
```javascript
const themeManager = app.getModule('theme');

themeManager.addTheme('custom', {
    name: 'Custom Theme',
    icon: 'fas fa-palette',
    colors: {
        primary: '#ff6b6b',
        background: '#f8f9fa'
    }
});
```

## 🐛 Debug

### Console
```javascript
// Accès aux modules
window.NeoSafiApp.getModule('payment')
window.logger.info('Debug message')
window.Storage.getStats()

// Statistiques
window.NeoSafiApp.emit('app:stats')
```

### Logs
- **Niveaux** : ERROR, WARN, INFO, DEBUG
- **Formatage** : Couleurs, emojis, timestamps
- **Performance** : Mesures automatiques
- **Groupes** : Organisation des logs

### Monitoring
- **Performance Observer** : Métriques de chargement
- **Intersection Observer** : Lazy loading
- **Error Handling** : Capture globale des erreurs

## 🚀 Production

### Optimisations
1. **Minification** : Utiliser un bundler (Webpack, Rollup)
2. **Tree Shaking** : Éliminer le code non utilisé
3. **Code Splitting** : Charger les modules à la demande
4. **Service Worker** : Cache et fonctionnement hors ligne

### Configuration Production
```javascript
export const CONFIG = {
    DEBUG: {
        ENABLED: false,
        LOG_LEVEL: 'error'
    },
    PERFORMANCE: {
        CACHE_DURATION: 3600000 // 1h
    }
};
```

## 📊 Métriques

### Performance
- **Temps de chargement** : < 2s
- **First Paint** : < 1s
- **Interactive** : < 3s
- **Bundle size** : < 100KB (gzipped)

### Compatibilité
- **ES6 Modules** : Chrome 61+, Firefox 60+, Safari 11+
- **Fallback** : Script legacy pour anciens navigateurs
- **Progressive Enhancement** : Fonctionnalités dégradées gracieusement

## 🔄 Migration

### Depuis l'ancien système
1. Les anciens scripts restent fonctionnels (fallback)
2. Migration progressive module par module
3. Tests de régression pour chaque module
4. Documentation des breaking changes

### Étapes
1. ✅ Structure modulaire créée
2. ✅ Modules core implémentés
3. ✅ Système de paiement migré
4. 🔄 Tests et optimisations
5. 📦 Build et déploiement