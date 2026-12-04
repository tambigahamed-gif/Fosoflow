import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, Box, BrainCircuit, ChevronLeft, CreditCard, Heart, Home, LayoutDashboard, LogOut, Menu, MessageCircle, MoreHorizontal, Package, Search, Settings, Shield, ShoppingBag, ShoppingBasket, Store, Truck, Users, Wallet, Wrench, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../app/auth';
import type { AppRole } from '../../types';
import { toast } from 'sonner';

const navByRole: Record<AppRole, { label: string; path: string; icon: typeof LayoutDashboard }[]> = {
  client: [
    { label: 'Vue d’ensemble', path: 'dashboard', icon: LayoutDashboard }, { label: 'Mon panier', path: 'cart', icon: ShoppingBasket }, { label: 'Mes commandes', path: 'orders', icon: ShoppingBag }, { label: 'Mes demandes de devis', path: 'service-requests', icon: Wrench }, { label: 'Mes favoris', path: 'favorites', icon: Heart }, { label: 'Mes avis', path: 'reviews', icon: Shield }, { label: 'Messages', path: 'messages', icon: MessageCircle }, { label: 'Livraisons', path: 'deliveries', icon: Truck }, { label: 'Notifications', path: 'notifications', icon: Bell }, { label: 'Mon profil', path: 'settings', icon: Settings },
  ],
  merchant: [
    { label: 'Vue d’ensemble', path: 'dashboard', icon: LayoutDashboard }, { label: 'Ma boutique', path: 'shop', icon: Store }, { label: 'Produits', path: 'products', icon: Box }, { label: 'Commandes', path: 'orders', icon: ShoppingBag }, { label: 'Business', path: 'business', icon: Wallet }, { label: 'FasoFlow Intelligence', path: 'intelligence', icon: BrainCircuit }, { label: 'Messages', path: 'messages', icon: MessageCircle }, { label: 'Notifications', path: 'notifications', icon: Bell }, { label: 'Avis clients', path: 'reviews', icon: Heart }, { label: 'Statistiques', path: 'analytics', icon: Wallet }, { label: 'Abonnement', path: 'subscription', icon: CreditCard }, { label: 'Paramètres', path: 'settings', icon: Settings },
  ],
  courier: [
    { label: 'Vue d’ensemble', path: 'dashboard', icon: LayoutDashboard }, { label: 'Courses', path: 'deliveries', icon: Truck }, { label: 'Historique', path: 'history', icon: Package }, { label: 'Messages', path: 'messages', icon: MessageCircle }, { label: 'Notifications', path: 'notifications', icon: Bell }, { label: 'Revenus', path: 'earnings', icon: Wallet }, { label: 'Abonnement', path: 'subscription', icon: CreditCard }, { label: 'Paramètres', path: 'settings', icon: Settings },
  ],
  service_provider: [
    { label: 'Vue d’ensemble', path: 'dashboard', icon: LayoutDashboard }, { label: 'Mes prestations', path: 'services', icon: Wrench }, { label: 'Demandes reçues', path: 'requests', icon: MessageCircle }, { label: 'Messages', path: 'messages', icon: MessageCircle }, { label: 'Notifications', path: 'notifications', icon: Bell }, { label: 'Profil professionnel', path: 'profile', icon: Settings },
  ],
  admin: [
    { label: 'Vue d’ensemble', path: 'dashboard', icon: LayoutDashboard }, { label: 'Utilisateurs', path: 'users', icon: Users }, { label: 'Prestataires', path: 'providers', icon: Wrench }, { label: 'Boutiques', path: 'shops', icon: Store }, { label: 'Produits', path: 'products', icon: Box }, { label: 'Services', path: 'services', icon: Wrench }, { label: 'Devis services', path: 'service-requests', icon: MessageCircle }, { label: 'Avis services', path: 'service-reviews', icon: Shield }, { label: 'Commandes', path: 'orders', icon: ShoppingBag }, { label: 'Livraisons', path: 'deliveries', icon: Truck }, { label: 'Paiements', path: 'payments', icon: CreditCard }, { label: 'Abonnements', path: 'subscriptions', icon: Wallet }, { label: 'Signalements', path: 'reports', icon: Shield }, { label: 'Notifications', path: 'notifications', icon: Bell }, { label: 'Paramètres', path: 'settings', icon: Settings },
  ],
};
const titles: Record<AppRole, string> = { client: 'Espace client', merchant: 'Espace commerçant', courier: 'Espace livreur', service_provider: 'Espace prestataire', admin: 'Administration FasoFlow' };

export function DashboardLayout({ role, children }: { role: AppRole; children?: React.ReactNode }) {
  const { profile, user } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  async function signOut() {
    if (!supabase) { toast.error('La déconnexion est indisponible pour le moment.'); return; }
    try {
      const { error } = await supabase.auth.signOut();
      if (error) { toast.error(`Déconnexion impossible : ${error.message}`); return; }
      toast.success('Vous êtes déconnecté.');
      navigate('/');
    } catch (reason) {
      toast.error(`Déconnexion impossible : ${reason instanceof Error ? reason.message : 'erreur réseau inattendue'}`);
    }
  }
  const nav = navByRole[role];
  const dashboardPath = role === 'service_provider' ? '/provider' : `/${role}`;
  const current = location.pathname.split('/')[2] || 'dashboard';
  return <div className="page-wrap pb-28 pt-8 lg:pb-16">
    <div className="mb-6 flex items-center justify-between gap-4"><div><Link to="/" className="inline-flex items-center gap-1 text-xs font-bold text-faso-muted hover:text-faso-forest"><ChevronLeft className="h-4 w-4" /> Retour à la marketplace</Link><h1 className="mt-3 font-display text-2xl font-extrabold">{titles[role]}</h1></div>{role === 'admin' && <button type="button" className="grid h-11 w-11 place-items-center rounded-xl border border-faso-line bg-white focus:outline-none focus:ring-4 focus:ring-faso-forest/20 lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={open} aria-controls="dashboard-navigation">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>}</div>
    <div className="grid gap-6 lg:grid-cols-[245px_minmax(0,1fr)]">
      <aside id="dashboard-navigation" className={`${role === 'admin' && open ? 'block' : 'hidden'} card-surface h-fit p-3 lg:sticky lg:top-28 lg:block`}>
        <div className="mb-3 rounded-2xl bg-faso-ivory p-4"><p className="text-xs font-bold uppercase tracking-wide text-faso-muted">Connecté en tant que</p><p className="mt-1 truncate font-display font-extrabold">{profile?.full_name || user?.email || 'Membre FasoFlow'}</p><p className="mt-1 text-xs capitalize text-faso-forest">{role}</p></div>
        <nav aria-label={`Navigation ${titles[role].toLocaleLowerCase('fr')}`} className="grid gap-1">{nav.map(({ label, path, icon: Icon }) => { const active = current === path || (path === 'dashboard' && (current === 'dashboard' || current === '')); return <Link key={path} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-faso-forest/20 ${active ? 'bg-faso-forest text-white' : 'text-faso-muted hover:bg-faso-ivory hover:text-faso-ink'}`} to={`${dashboardPath}/${path}`}><Icon className="h-4 w-4" aria-hidden="true" />{label}</Link>; })}</nav>
        <button onClick={() => void signOut()} className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-faso-muted hover:bg-red-50 hover:text-red-700"><LogOut className="h-4 w-4" /> Déconnexion</button>
      </aside>
      <section className="min-w-0">{children ?? <Outlet />}</section>
    </div>
    {role !== 'admin' && <MobileRoleNavigation role={role} dashboardPath={dashboardPath} />}
  </div>;
}

function MobileRoleNavigation({ role, dashboardPath }: { role: Exclude<AppRole, 'admin'>; dashboardPath: string }) {
  const [plusOpen, setPlusOpen] = useState(false);
  const location = useLocation();
  const orderPath = role === 'courier' ? `${dashboardPath}/deliveries` : role === 'service_provider' ? `${dashboardPath}/requests` : `${dashboardPath}/orders`;
  const primary = [
    { label: 'Accueil', to: `${dashboardPath}/dashboard`, icon: Home },
    { label: 'Explorer', to: '/marketplace', icon: Search },
    { label: 'Commandes', to: orderPath, icon: ShoppingBag },
    { label: 'Messages', to: `${dashboardPath}/messages`, icon: MessageCircle },
  ];
  const omit = new Set(['dashboard', 'orders', 'deliveries', 'requests', 'messages']);
  const roleLinks = navByRole[role]
    .filter(({ path }) => !omit.has(path))
    .map(({ label, path }) => ({ label: path === 'settings' ? 'Profil et paramètres' : label, to: `${dashboardPath}/${path}` }));
  const commonLinks = [
    { label: role === 'merchant' ? 'Boutique' : 'Boutiques', to: role === 'merchant' ? `${dashboardPath}/shop` : '/shops' },
    { label: 'Services', to: role === 'service_provider' ? `${dashboardPath}/services` : '/services' },
    { label: 'Assistance', to: '/contact' },
  ];
  const deliveryLink = role === 'client' ? { label: 'Livraisons', to: `${dashboardPath}/deliveries` } : role === 'merchant' ? { label: 'Livraisons', to: `${dashboardPath}/orders` } : role === 'courier' ? { label: 'Livraisons', to: `${dashboardPath}/deliveries` } : null;
  const links = [...commonLinks, ...roleLinks, ...(deliveryLink ? [deliveryLink] : [])].filter((item, index, all) => all.findIndex((candidate) => candidate.to === item.to) === index);
  const matches = (to: string) => location.pathname === to || location.pathname.startsWith(`${to}/`);

  return <>
    {plusOpen && <button type="button" aria-label="Fermer le menu Plus" className="fixed inset-0 z-40 bg-black/20 lg:hidden" onClick={() => setPlusOpen(false)} />}
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-faso-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(27,49,39,.08)] backdrop-blur lg:hidden">
      {plusOpen && <div id="mobile-plus-menu" className="absolute inset-x-3 bottom-[calc(100%+0.5rem)] max-h-[70vh] overflow-y-auto rounded-2xl border border-faso-line bg-white p-3 shadow-xl" role="region" aria-label="Menu Plus">
        <div className="mb-2 flex items-center justify-between px-2"><h2 className="font-display text-lg font-extrabold">Plus</h2><button type="button" onClick={() => setPlusOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-faso-ivory" aria-label="Fermer"> <X className="h-4 w-4" /></button></div>
        <nav className="grid gap-1" aria-label="Autres sections">
          {links.map((item) => <Link key={item.to} to={item.to} onClick={() => setPlusOpen(false)} className={`rounded-xl px-3 py-3 text-sm font-semibold ${matches(item.to) ? 'bg-faso-ivory text-faso-forest' : 'text-faso-ink hover:bg-faso-ivory'}`} aria-current={matches(item.to) ? 'page' : undefined}>{item.label}</Link>)}
          <div className="rounded-xl bg-faso-ivory/70 px-3 py-3 text-sm text-faso-muted" aria-disabled="true"><span className="block font-semibold">Portefeuille</span><span className="mt-1 block text-xs">Indisponible pour le moment : aucun solde n’est simulé.</span></div>
        </nav>
      </div>}
      <nav className="grid grid-cols-5" aria-label="Navigation mobile principale">
        {primary.map(({ label, to, icon: Icon }) => <Link key={label} to={to} className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-bold ${matches(to) ? 'text-faso-forest' : 'text-faso-muted'}`} aria-current={matches(to) ? 'page' : undefined}><Icon className="h-5 w-5" aria-hidden="true" /><span className="truncate">{label}</span></Link>)}
        <button type="button" onClick={() => setPlusOpen((value) => !value)} className={`flex min-h-14 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-bold ${plusOpen ? 'text-faso-forest' : 'text-faso-muted'}`} aria-expanded={plusOpen} aria-controls="mobile-plus-menu"><MoreHorizontal className="h-5 w-5" aria-hidden="true" /><span>Plus</span></button>
      </nav>
    </div>
  </>;
}
