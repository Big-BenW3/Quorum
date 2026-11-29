-- Append-only guards for AuditEvent, Ballot and BallotSelection (defence in depth).
-- The preferred protection is a non-owner application role without UPDATE/DELETE on these
-- tables (grants section of prisma/postgres/append-only.sql); these triggers stop accidental
-- writes even from the table owner. See docs/threat-model.md for what this does not protect.
CREATE OR REPLACE FUNCTION quorum_append_only() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION '% is append-only', TG_TABLE_NAME USING ERRCODE = 'restrict_violation';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS "AuditEvent_append_only" ON "AuditEvent";
CREATE TRIGGER "AuditEvent_append_only" BEFORE UPDATE OR DELETE ON "AuditEvent"
  FOR EACH ROW EXECUTE FUNCTION quorum_append_only();

DROP TRIGGER IF EXISTS "Ballot_append_only" ON "Ballot";
CREATE TRIGGER "Ballot_append_only" BEFORE UPDATE OR DELETE ON "Ballot"
  FOR EACH ROW EXECUTE FUNCTION quorum_append_only();

DROP TRIGGER IF EXISTS "BallotSelection_append_only" ON "BallotSelection";
CREATE TRIGGER "BallotSelection_append_only" BEFORE UPDATE OR DELETE ON "BallotSelection"
  FOR EACH ROW EXECUTE FUNCTION quorum_append_only();