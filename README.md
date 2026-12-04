<p align="center">
  <a href="https://git.io/typing-svg"><img src="https://readme-typing-svg.herokuapp.com?font=Mea+Culpa&amp;size=27&amp;pause=1000&amp;color=B38B0A&amp;width=435&amp;center=true&amp;lines=Knitty" alt="Typing SVG" /></a>
</p>

<p align="center">
  <img src="ASSETS_README/LandingPage.png" alt="Knitty landing page" width="100%" />
</p>

## About Knitty

Knitty is a free digital archive for sewing and crochet enthusiasts. It allows visitors to explore patterns, search by keywords and filter by category. Registered users can also access their personal area and view their wishlist. The project focuses on sharing creative resources rather than selling them.

<details>
<summary>Use case diagram</summary>

![Use case diagram](ASSETS_README/UseCasesDiagram.png)

</details>

## Tech Stack

| Frontend | Backend |
| --- | --- |
| React, TypeScript, Vite | Java 21, Spring Boot, Maven |
| CSS, React Router | Spring Data JPA, Hibernate |
| Axios | MariaDB, XAMPP, phpMyAdmin |

## Local Installation

**Requirements:** JDK 21, Node.js 22.12+ (compatible with Vite 7), npm, Git and XAMPP.

### 1. Set up the database

Clone or download this repository. Start MySQL and Apache in XAMPP, open [phpMyAdmin](http://localhost/phpmyadmin/) and create a database named `db_knitty`. Import a compatible SQL export containing the schema and sample data.

<details>
<summary>Database diagrams</summary>

**Conceptual model**

![Conceptual diagram](ASSETS_README/ConceptualDiagram.png)

**UML model**

![UML diagram](ASSETS_README/UMLDiagram.png)

**Relational model**

![Relational diagram](ASSETS_README/RelacionalDiagram.png)

</details>

### 2. Run the backend

Check `knitty-backend/src/main/resources/application.properties` and adjust the database credentials to match your local setup. The configured database port is `3306` and the backend port is `8080`.

From the repository root, run the following in PowerShell:

```powershell
cd knitty-backend
.\mvnw.cmd spring-boot:run
```

On macOS or Linux, use `bash mvnw spring-boot:run` instead. Keep the backend running.

### 3. Run the frontend

In `knitty_frontend/vite.config.ts`, make sure the `/api` and `/media` proxy targets point to `http://127.0.0.1:8080` to match the backend.

Open a second terminal at the repository root:

```bash
cd knitty_frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) (or the address printed by Vite).

### 4. Verify the API

In Postman, send a `GET` request to `http://localhost:8080/api/patrones`. A successful request should return `200 OK` and a JSON array of patterns.

![Postman API test](ASSETS_README/PostMan.png)

## Directory Structure
```text
KNITTY_WEBSITE--React/
├── ASSETS_README/                       
├── database/
│   └── schema.sql                      
├── knitty-backend/                    
│   └── src/
│       ├── main/
│       │   ├── java/com/knitty/knitty_backend/
│       │   │   ├── config/             
│       │   │   ├── controllers/         
│       │   │   ├── models/             
│       │   │   ├── repositories/        
│       │   │   └── services/           
│       │   └── resources/
│       │       ├── application.properties
│       │       └── static/
│       │           ├── gallery/        
│       │           └── patterns/        
│       └── test/java/                 
├── knitty_frontend/                   
│   ├── deploy/                         
│   ├── docs/screenshots/              
│   ├── e2e/                          
│   ├── public/                      
│   ├── scripts/
│   ├── src/
│   │   ├── api/                       
│   │   ├── assets/                     
│   │   ├── components/                  
│   │   ├── features/payments/           
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/                      
│   │   ├── test/
│   │   ├── types/                     
│   │   ├── utils/
│   │   └── view/policies/              
│   ├── styles/
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
├── README.md
├── pom.xml                             
└── pruebas_login_knitty.mjs            
```

## Project Documentation

For a more in-depth overview of the project, including its data models, ORM implementation, use cases and technical documentation, visit the [Knitty documentation folder on Google Drive](https://drive.google.com/drive/folders/1u3NhfRUUvn--q-BL0ryp6navsVvRezXX?usp=sharing).
