/* Madame Bourguiba — accès aux réservations.
   Mode réel : Supabase (table « reservations » + fonction « dates_reservees », voir supabase.sql).
   Mode démo : tout est gardé dans le localStorage de ce navigateur. */
window.PerleDB = (() => {
  const cfg = window.PERLE_CONFIG || {};
  const live = !!(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase && window.supabase.createClient);
  const sb = live ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  const ACTIVE = s => s !== 'annulee';   // une réservation annulée libère ses dates

  // ---------- dates (chaînes 'AAAA-MM-JJ', fuseau local) ----------
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => iso(new Date());
  const overlaps = (a1, a2, b1, b2) => a1 <= b2 && b1 <= a2;

  // ---------- mode démo ----------
  const LS = 'perle-demo-reservations';
  const load = () => { try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch { return []; } };
  const save = a => localStorage.setItem(LS, JSON.stringify(a));
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
  function demoConflict(r, ignoreId) {
    return load().some(x => x.id !== ignoreId && ACTIVE(x.status) && x.dress_id === r.dress_id &&
      overlaps(r.start_date, r.end_date, x.start_date, x.end_date));
  }

  const taken = 'Ces dates viennent d\'être réservées pour cette robe. Choisissez-en d\'autres.';
  const friendly = e => (e && (e.code === '23P01' || /chevauchement|exclusion/i.test(e.message || ''))) ? taken
    : (e && e.message) || 'Une erreur est survenue. Réessayez dans un instant.';

  // dates occupées (sans données personnelles) : [{dress_id, start_date, end_date}]
  async function booked() {
    if (!live) return load().filter(x => ACTIVE(x.status) && x.end_date >= today())
      .map(({ dress_id, start_date, end_date }) => ({ dress_id, start_date, end_date }));
    const { data, error } = await sb.rpc('dates_reservees');
    if (error) throw new Error(friendly(error));
    return data || [];
  }

  // demande de réservation d'une cliente
  async function reserve(r) {
    const row = { ...r, status: 'en_attente' };
    if (!live) {
      if (demoConflict(row)) return { ok: false, error: taken };
      save([...load(), { ...row, id: uid(), created_at: new Date().toISOString() }]);
      return { ok: true };
    }
    const { error } = await sb.from('reservations').insert(row);
    return error ? { ok: false, error: friendly(error) } : { ok: true };
  }

  // statut actuel des demandes d'une cliente (réponse de la boutique) :
  // reqs = [{dress_id, start_date, phone}] → ['en_attente' | 'confirmee' | 'annulee' | null, …]
  async function statuses(reqs) {
    if (!live) {
      const all = load();
      return reqs.map(r => {
        const x = all.filter(a => a.dress_id === r.dress_id && a.start_date === r.start_date && a.phone === r.phone).pop();
        return x ? x.status : null;
      });
    }
    return Promise.all(reqs.map(async r => {
      const { data, error } = await sb.rpc('statut_demande', { p_dress: r.dress_id, p_date: r.start_date, p_phone: r.phone });
      return error ? null : data;
    }));
  }

  // ---------- admin ----------
  async function list() {
    if (!live) return load().sort((a, b) => a.start_date.localeCompare(b.start_date));
    const { data, error } = await sb.from('reservations').select('*').order('start_date');
    if (error) throw new Error(friendly(error));
    return data || [];
  }
  async function update(id, patch) {
    if (!live) {
      const a = load(), x = a.find(r => r.id === id);
      if (!x) return { ok: false, error: 'Réservation introuvable.' };
      const next = { ...x, ...patch };
      if (ACTIVE(next.status) && demoConflict(next, id)) return { ok: false, error: taken };
      Object.assign(x, patch); save(a); return { ok: true };
    }
    const { error } = await sb.from('reservations').update(patch).eq('id', id);
    return error ? { ok: false, error: friendly(error) } : { ok: true };
  }
  async function remove(id) {
    if (!live) { save(load().filter(r => r.id !== id)); return { ok: true }; }
    const { error } = await sb.from('reservations').delete().eq('id', id);
    return error ? { ok: false, error: friendly(error) } : { ok: true };
  }
  // l'admin bloque des dates elle-même (ou saisit une réservation prise par téléphone)
  async function add(r) {
    if (!live) {
      if (ACTIVE(r.status) && demoConflict(r)) return { ok: false, error: taken };
      save([...load(), { ...r, id: uid(), created_at: new Date().toISOString() }]);
      return { ok: true };
    }
    const { error } = await sb.from('reservations').insert(r);
    return error ? { ok: false, error: friendly(error) } : { ok: true };
  }

  // ---------- rendez-vous d'essayage (table « rendez_vous ») ----------
  const LS_RDV = 'perle-demo-rendezvous';
  const loadR = () => { try { return JSON.parse(localStorage.getItem(LS_RDV) || '[]'); } catch { return []; } };
  const saveR = a => localStorage.setItem(LS_RDV, JSON.stringify(a));
  const slotTaken = 'Ce créneau vient d\'être pris. Choisissez une autre heure.';
  const friendlyR = e => (e && (e.code === '23505' || /duplicate|unique/i.test(e.message || ''))) ? slotTaken : friendly(e);
  // créneaux déjà pris (sans données personnelles) : [{day, slot}]
  async function slotsTaken() {
    if (!live) return loadR().filter(x => x.status !== 'annule' && x.day >= today()).map(({ day, slot }) => ({ day, slot }));
    const { data, error } = await sb.rpc('creneaux_pris');
    if (error) throw new Error(friendly(error));
    return data || [];
  }
  async function bookAppt(a) {
    const row = { ...a, status: 'en_attente' };
    if (!live) {
      if (loadR().some(x => x.status !== 'annule' && x.day === a.day && x.slot === a.slot)) return { ok: false, error: slotTaken };
      saveR([...loadR(), { ...row, id: uid(), created_at: new Date().toISOString() }]);
      return { ok: true };
    }
    const { error } = await sb.from('rendez_vous').insert(row);
    return error ? { ok: false, error: friendlyR(error) } : { ok: true };
  }
  async function apptStatuses(reqs) {
    if (!live) {
      const all = loadR();
      return reqs.map(r => { const x = all.filter(a => a.day === r.day && a.slot === r.slot && a.phone === r.phone).pop(); return x ? x.status : null; });
    }
    return Promise.all(reqs.map(async r => {
      const { data, error } = await sb.rpc('statut_rendez_vous', { p_day: r.day, p_slot: r.slot, p_phone: r.phone });
      return error ? null : data;
    }));
  }
  async function apptList() {
    if (!live) return loadR().sort((a, b) => (a.day + a.slot).localeCompare(b.day + b.slot));
    const { data, error } = await sb.from('rendez_vous').select('*').order('day').order('slot');
    if (error) throw new Error(friendly(error));
    return data || [];
  }
  async function apptUpdate(id, patch) {
    if (!live) {
      const a = loadR(), x = a.find(r => r.id === id); if (!x) return { ok: false, error: 'Rendez-vous introuvable.' };
      if (patch.status && patch.status !== 'annule' && a.some(r => r.id !== id && r.status !== 'annule' && r.day === x.day && r.slot === x.slot))
        return { ok: false, error: slotTaken };
      Object.assign(x, patch); saveR(a); return { ok: true };
    }
    const { error } = await sb.from('rendez_vous').update(patch).eq('id', id);
    return error ? { ok: false, error: friendlyR(error) } : { ok: true };
  }
  async function apptRemove(id) {
    if (!live) { saveR(loadR().filter(r => r.id !== id)); return { ok: true }; }
    const { error } = await sb.from('rendez_vous').delete().eq('id', id);
    return error ? { ok: false, error: friendly(error) } : { ok: true };
  }

  // ---------- connexion admin ----------
  async function session() {
    if (!live) return { demo: true };
    const { data } = await sb.auth.getSession();
    return data.session;
  }
  async function signIn(email, password) {
    if (!live) return { ok: true };
    const { error } = await sb.auth.signInWithPassword({ email, password });
    return error ? { ok: false, error: 'E-mail ou mot de passe incorrect.' } : { ok: true };
  }
  async function signOut() { if (live) await sb.auth.signOut(); }

  return { live, booked, reserve, statuses, list, update, remove, add, session, signIn, signOut,
           slotsTaken, bookAppt, apptStatuses, apptList, apptUpdate, apptRemove,
           demoKeys: [LS, LS_RDV],
           date: { iso, parse, addDays, today, overlaps } };
})();
