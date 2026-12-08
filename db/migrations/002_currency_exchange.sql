-- Modelo de datos de CambioVenezuela

CREATE TABLE currencies (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code varchar(3) NOT NULL UNIQUE CHECK (code ~ '^[A-Z]{3}$'),
  name varchar(80) NOT NULL UNIQUE
);

CREATE TABLE rate_sources (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name varchar(100) NOT NULL UNIQUE,
  url text
);

-- Relación muchos a muchos entre fuentes y monedas.
CREATE TABLE source_currencies (
  source_id integer NOT NULL REFERENCES rate_sources(id) ON DELETE CASCADE,
  currency_id integer NOT NULL REFERENCES currencies(id) ON DELETE CASCADE,
  PRIMARY KEY (source_id, currency_id)
);

CREATE TABLE exchange_rates (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  base_currency_id integer NOT NULL REFERENCES currencies(id),
  quote_currency_id integer NOT NULL REFERENCES currencies(id),
  rate numeric(18,6) NOT NULL CHECK (rate > 0),
  rate_date date NOT NULL,
  source_id integer NOT NULL REFERENCES rate_sources(id),
  CONSTRAINT different_currencies CHECK (base_currency_id <> quote_currency_id),
  CONSTRAINT unique_exchange_rate UNIQUE (
    base_currency_id, quote_currency_id, rate_date, source_id
  )
);

CREATE TABLE conversions (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  amount numeric(18,2) NOT NULL CHECK (amount > 0),
  source_currency_id integer NOT NULL REFERENCES currencies(id),
  target_currency_id integer NOT NULL REFERENCES currencies(id),
  exchange_rate numeric(18,6) NOT NULL CHECK (exchange_rate > 0),
  converted_amount numeric(18,2) NOT NULL CHECK (converted_amount >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT different_conversion_currencies
    CHECK (source_currency_id <> target_currency_id)
);

CREATE INDEX idx_exchange_rates_date
  ON exchange_rates (rate_date DESC);

CREATE INDEX idx_conversions_created_at
  ON conversions (created_at DESC);
