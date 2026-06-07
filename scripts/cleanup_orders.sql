-- Cleanup script: delete past orders and cancelled orders
-- WARNING: This permanently removes data. Backup your DB before running.

SET FOREIGN_KEY_CHECKS=0;

-- Show counts before
SELECT 'orders_before' as tag, COUNT(*) FROM orders WHERE status IN ('CANCELLED','DELIVERED');
SELECT 'order_items_before' as tag, COUNT(*) FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE status IN ('CANCELLED','DELIVERED'));

-- Delete order items belonging to the target orders
DELETE oi FROM order_items oi
WHERE oi.order_id IN (SELECT id FROM orders WHERE status IN ('CANCELLED','DELIVERED'));

-- Delete the orders themselves
DELETE FROM orders WHERE status IN ('CANCELLED','DELIVERED');

-- Show counts after
SELECT 'orders_after' as tag, COUNT(*) FROM orders WHERE status IN ('CANCELLED','DELIVERED');
SELECT 'order_items_after' as tag, COUNT(*) FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE status IN ('CANCELLED','DELIVERED'));

SET FOREIGN_KEY_CHECKS=1;

-- Commit if using transactional engine
COMMIT;
