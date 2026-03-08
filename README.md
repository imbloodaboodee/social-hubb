### Using Docker (Recommended)

1. Download Docker Desktop (If you already have Docker Desktop, skip this step)
2. Open command line in the code repository.
3. Run 'docker compose -f docker-compose.yml down'
4. Run 'docker compose -f docker-compose.yml up -d'
5. Check if there are a compose stack named 'ati' in your Docker Desktop's Containers tab, and if there are 3 containers in the stack, and all 3 are running
6. Open 'localhost:5173' in the browser to use the website


### Running manually

1. Ensure you have Node 18+, Java 17 and MySQL Server downloaded.
2. Create a database named social_db in your MySQL Server.
3. Modify applications.properties so the root user and password matches that of your MySQL Server.
4. Open terminal, run the following commands respectively:
    4.1. Client:
        cd client
        npm install
        npm run dev
5. Use IntelliJ to open and run the social media server


**Note: ports 5173, 8080 have to be free in order to run the code.**

** Admin Account:**
    email: admin@gmail.com
    password: admin123
