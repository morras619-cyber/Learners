-- Founder decision (11 December 2026): the buddies are now the founder's ten characters (lion, owl,
-- elephant, zebra, fox, rabbit, giraffe, penguin, panda, rhino). A child who had one of the five
-- removed animals (hippo, leopard, turtle, butterfly, dolphin) gets the lion; the parent can pick
-- another buddy on the child's page. Data only: no table changes.
UPDATE "app"."learner_profiles"
SET "avatarKey" = 'lion'
WHERE "avatarKey" IN ('hippo', 'leopard', 'turtle', 'butterfly', 'dolphin');
