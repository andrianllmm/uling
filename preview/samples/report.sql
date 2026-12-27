-- Active users by month
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL
);

SELECT date_trunc('month', u.created_at) AS month, COUNT(*) AS total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
WHERE u.active = TRUE AND o.amount > 10.5
GROUP BY 1
ORDER BY total DESC;
