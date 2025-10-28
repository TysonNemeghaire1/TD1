# TD1 Mise en place d'un pipeline CI/CD avec Docker et GitHub Actions

## Enoncé

Objectifs :
- Automatiser le déploiement d'une application Dockerisée via GitHub Actions.  

### Étapes à suivre :
1. Création d'une application Dockerisée :
   - Créez une application simple (par exemple, un serveur Node.js) et rédigez un
   Dockerfile.
2. Écriture d'un fichier de configuration GitHub Actions :
   - Créez un fichier .github/workflows/ci-cd.yml pour définir le pipeline
   CI/CD. Incluez des étapes pour builder l'image Docker, exécuter des tests et
   déployer l'image sur Docker Hub.
3. Configuration des secrets :
   - Ajoutez les secrets nécessaires (Docker Hub username et password) dans les
   paramètres de votre dépôt GitHub.
4. Exécution du pipeline :
   - Poussez vos modifications vers le dépôt pour déclencher le workflow CI/CD.
   Surveillez les logs pour assurer que le pipeline s'exécute correctement.
5. Vérification du déploiement :
   - Vérifiez que la dernière version de votre application est déployée sur Docker
   Hub.