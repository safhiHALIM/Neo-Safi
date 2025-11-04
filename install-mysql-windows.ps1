# Script d'installation MySQL pour Windows
# Exécuter en tant qu'administrateur

Write-Host "🚀 Installation de MySQL sur Windows..." -ForegroundColor Green

# Vérifier si Chocolatey est installé
if (!(Get-Command choco -ErrorAction SilentlyContinue)) {
    Write-Host "📦 Installation de Chocolatey..." -ForegroundColor Yellow
    Set-ExecutionPolicy Bypass -Scope Process -Force
    [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
    iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
    
    # Recharger la session
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
}

# Installer MySQL
Write-Host "🗄️ Installation de MySQL..." -ForegroundColor Yellow
choco install mysql -y

# Démarrer le service MySQL
Write-Host "▶️ Démarrage du service MySQL..." -ForegroundColor Yellow
Start-Service MySQL80

# Attendre que le service soit prêt
Start-Sleep -Seconds 10

# Configuration sécurisée de MySQL
Write-Host "🔒 Configuration de MySQL..." -ForegroundColor Yellow
Write-Host "Veuillez exécuter les commandes suivantes dans MySQL :" -ForegroundColor Cyan
Write-Host ""
Write-Host "mysql -u root -p" -ForegroundColor White
Write-Host ""
Write-Host "Puis dans MySQL :" -ForegroundColor Cyan
Write-Host "CREATE DATABASE neosafi_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" -ForegroundColor White
Write-Host "CREATE USER 'neosafi_user'@'localhost' IDENTIFIED BY 'neosafi123';" -ForegroundColor White
Write-Host "GRANT ALL PRIVILEGES ON neosafi_db.* TO 'neosafi_user'@'localhost';" -ForegroundColor White
Write-Host "FLUSH PRIVILEGES;" -ForegroundColor White
Write-Host "EXIT;" -ForegroundColor White
Write-Host ""

Write-Host "✅ Installation terminée !" -ForegroundColor Green
Write-Host "📝 N'oubliez pas de mettre à jour le fichier .env avec vos paramètres MySQL" -ForegroundColor Yellow