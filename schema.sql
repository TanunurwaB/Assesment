CREATE TABLE customers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE recipients (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (id, customer_id)
);

CREATE TABLE transfers (
  id SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  recipient_id INTEGER NOT NULL REFERENCES recipients(id) ON DELETE RESTRICT,
  amount NUMERIC(10,2) NOT NULL CHECK (amount >= 10 AND amount <= 1000),
  fee NUMERIC(10,2) NOT NULL CHECK (fee >= 0),
  total NUMERIC(10,2) NOT NULL,
  status VARCHAR(10) NOT NULL CHECK (status IN ('PENDING', 'PAID', 'FAILED', 'CANCELLED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  FOREIGN KEY (recipient_id, customer_id)
    REFERENCES recipients(id, customer_id)
);

INSERT INTO customers (name) VALUES
  ('Tadiwa Moyo'),
  ('Anesu Chirwa'),
  ('Kudzai Ncube'),
  ('Nyasha Dube');

INSERT INTO recipients (customer_id, name) VALUES
  (1, 'Rudo Moyo'),
  (1, 'Tinashe Moyo'),
  (2, 'Farai Chirwa'),
  (3, 'Makanaka Ncube');

INSERT INTO transfers (customer_id, recipient_id, amount, fee, total, status, created_at) VALUES
  (1, 1, 100.00, 3.00, 103.00, 'PENDING', NOW() - INTERVAL '3 hours'),
  (1, 2, 50.00, 2.00, 52.00, 'PAID', NOW() - INTERVAL '2 days'),
  (1, 1, 66.67, 2.00, 68.67, 'FAILED', NOW() - INTERVAL '5 days'),
  (2, 3, 200.00, 6.00, 206.00, 'PENDING', NOW() - INTERVAL '30 minutes'),
  (2, 3, 500.00, 15.00, 515.00, 'PAID', NOW() - INTERVAL '1 month'),
  (2, 3, 1000.00, 30.00, 1030.00, 'CANCELLED', NOW() - INTERVAL '10 hours'),
  (3, 4, 10.00, 2.00, 12.00, 'PAID', NOW() - INTERVAL '1 hour'),
  (3, 4, 75.00, 2.25, 77.25, 'PENDING', NOW() - INTERVAL '4 hours'),
  (3, 4, 120.00, 3.60, 123.60, 'FAILED', NOW() - INTERVAL '3 days'),
  (3, 4, 300.00, 9.00, 309.00, 'PAID', NOW() - INTERVAL '20 minutes');
