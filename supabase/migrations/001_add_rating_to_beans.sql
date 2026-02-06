-- Add rating column to beans table
-- This migration adds a nullable rating column (0-5 scale) to the beans table

ALTER TABLE beans
ADD COLUMN rating NUMERIC(2, 1) CHECK (rating IS NULL OR (rating >= 0 AND rating <= 5));

-- Add comment for documentation
COMMENT ON COLUMN beans.rating IS 'Bean rating from 0-5 (nullable)';
