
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
