ResQNet database SQL files

Files:
- schema.sql: original uploaded schema file (existing file; do not overwrite casually).
- dbms_implementation.sql: view, stored procedures, function, trigger, and cursor procedure created during DBMS work.
- dbms_queries.sql: read-only SQL demonstrations and verification queries.

IMPORTANT SCHEMA RECONCILIATION NOTE
The uploaded schema.sql is an earlier schema snapshot. It defines 10 core tables and does NOT include all objects/columns currently reported by the live resqnet database. In particular, the live database work uses:
- reservations.legacy_fulfilment_accounted
- reservation_fulfilments
- admin_audit_logs
and the live database has additional tables beyond those in the uploaded schema.sql.

Therefore:
1. Do not assume the uploaded schema.sql is a current full backup.
2. Do not drop or recreate the live resqnet database.
3. Do not run schema.sql against an existing populated database as a way to synchronize it.
4. Before sharing/deploying, export the current live database schema (structure only) from MySQL Workbench or use mysqldump --no-data, then reconcile it with schema.sql.
5. dbms_implementation.sql contains DROP statements for its own stored routines/trigger so it can be rerun, but it expects the live schema described above. It does not create missing application tables.

The implementation SQL was transcribed from the statements successfully executed in the current project work. The trigger was created and verified, but was not tested with a new fulfilment insert to avoid changing existing application data.