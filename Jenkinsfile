
pipeline {
    agent any

    environment {
        DOCKERHUB_CREDENTIALS = credentials('dockerhub-creds')
        BACKEND_IMAGE = 'arulnambi1806/task-manager-backend'
        FRONTEND_IMAGE = 'arulnambi1806/task-manager-frontend'
        EC2_HOST = '13.201.78.39'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Backend Install and Test') {
            steps {
                dir('backend') {
                    sh 'npm ci'
                    sh 'npm test'
                }
            }
        }

        stage('Frontend Install and Build') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm run build'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                    docker build \
                      -t "$BACKEND_IMAGE:$BUILD_NUMBER" \
                      -t "$BACKEND_IMAGE:latest" ./backend

                    docker build \
                      -t "$FRONTEND_IMAGE:$BUILD_NUMBER" \
                      -t "$FRONTEND_IMAGE:latest" ./frontend
                '''
            }
        }

        stage('Push to Docker Hub') {
            steps {
                sh '''
                    printf '%s' "$DOCKERHUB_CREDENTIALS_PSW" | \
                      docker login -u "$DOCKERHUB_CREDENTIALS_USR" --password-stdin

                    docker push "$BACKEND_IMAGE:$BUILD_NUMBER"
                    docker push "$BACKEND_IMAGE:latest"

                    docker push "$FRONTEND_IMAGE:$BUILD_NUMBER"
                    docker push "$FRONTEND_IMAGE:latest"
                '''
            }
        }

        stage('Deploy to EC2') {
            steps {
                withCredentials([file(
                    credentialsId: 'task-manager-env',
                    variable: 'ENV_FILE'
                )]) {
                    sshagent(credentials: ['ec2-ssh-key']) {
                        sh '''
                            set -e

                            ssh -o StrictHostKeyChecking=no \
                              ec2-user@"$EC2_HOST" 'mkdir -p ~/task-manager'

                            scp -o StrictHostKeyChecking=no \
                              docker-compose.yml \
                              ec2-user@"$EC2_HOST":~/task-manager/docker-compose.yml

                            scp -o StrictHostKeyChecking=no \
                              "$ENV_FILE" \
                              ec2-user@"$EC2_HOST":~/task-manager/.env

                            ssh -o StrictHostKeyChecking=no \
                              ec2-user@"$EC2_HOST" \
                              'cd ~/task-manager && docker compose pull && docker compose up -d && docker image prune -f'
                        '''
                    }
                }
            }
        }
    }

    post {
        always {
            sh 'docker logout || true'
        }
    }
}
