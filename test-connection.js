import { testConnection } from './config/database.js';

console.log('🔍 Test de connexion à MySQL...');

testConnection()
    .then(success => {
        if (success) {
            console.log('✅ Connexion réussie ! MySQL est prêt.');
            console.log('🚀 Vous pouvez maintenant exécuter : npm run init-db');
        } else {
            console.log('❌ Échec de la connexion.');
            console.log('💡 Vérifiez que MySQL est démarré et que les paramètres dans .env sont corrects.');
        }
        process.exit(success ? 0 : 1);
    })
    .catch(error => {
        console.error('❌ Erreur:', error.message);
        process.exit(1);
    });