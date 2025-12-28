CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100),
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE freelancers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  skill VARCHAR(100),
  rate INT,
  experience INT,
  city VARCHAR(100),
  status ENUM('available','busy','inactive'),
  photo TEXT,
  user_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE favorites (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  freelancer_id INT,
  UNIQUE(user_id, freelancer_id)
);

CREATE TABLE scraped_places (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255),
  address VARCHAR(255),
  phone VARCHAR(50),
  rating FLOAT,
  reviews INT,
  url TEXT,
  city VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
