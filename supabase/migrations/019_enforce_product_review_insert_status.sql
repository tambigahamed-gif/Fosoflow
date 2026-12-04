-- FasoFlow 019 — verrouiller le statut initial des avis produits.
-- Ne modifie aucune donnée ni contrainte de table; la policy existante est remplacée
-- pour conserver le comportement actuel (publication immédiate) sans laisser le client
-- choisir arbitrairement le statut à l'insertion. À appliquer après vérification autorisée.
begin;

drop policy if exists reviews_customer_insert on public.reviews;
create policy reviews_customer_insert on public.reviews
  for insert to authenticated
  with check (
    customer_id = (select auth.uid())
    and status = 'published'
    and exists (
      select 1
      from public.orders o
      where o.id = reviews.order_id
        and o.customer_id = (select auth.uid())
        and o.status = 'delivered'
        and o.shop_id = reviews.shop_id
    )
  );

commit;
