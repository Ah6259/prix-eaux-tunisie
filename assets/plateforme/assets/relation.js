/* Plateforme de mise en relation — LE moteur commun (21/12/2026, demande d'Ahmed : « réutilisable pour tout autre métier »).
   Un service = une fiche de réglages (services.json) : qui se déplace (executant : infirmier, livreur, médecin…), où ça va / d'où ça
   vient (destination : laboratoire, grossiste, pharmacie… ou rien), délai de réponse, notre part par visite.
   Fonctions PURES (aucun réseau, aucune date lue en cachette : « maintenant » est toujours donné) : le même fichier sert à la page
   d'essai (navigateur) et servira au serveur (Cloudflare Worker). Testé par test_relation.mjs.

   Règles d'Ahmed (21/12/2026) :
   - le pro INSCRIT et DISPONIBLE le plus proche reçoit la demande ; sans réponse dans le délai (15 min) -> le suivant ;
   - destination : la plus proche ; les ADHÉRENTS (qui paient) passent en premier ;
   - argent : le pro encaisse tout ; la plateforme COMPTE notre part (montant fixe par visite confirmée par le patient) ;
     dette en retard = plus de nouvelles demandes. Même chose pour les destinations adhérentes. */
(function (racine) {
  "use strict";

  /** Distance à vol d'oiseau en km (formule de haversine). */
  function distanceKm(a, b) {
    const R = 6371, rad = x => x * Math.PI / 180;
    const dLat = rad(b.lat - a.lat), dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  /** Pros qui peuvent recevoir la demande, du plus proche au plus loin.
      Exclus : pas de position, pas disponible, bloqué (dette en retard), trop loin pour lui (rayon_km), déjà essayés. */
  function candidats(pros, position, deja = []) {
    return pros
      .filter(p => p.lat != null && p.lon != null && p.disponible !== false && !p.bloque && !deja.includes(p.id))
      .map(p => ({ pro: p, km: distanceKm(position, p) }))
      .filter(x => x.km <= (x.pro.rayon_km || 10))
      .sort((a, b) => a.km - b.km);
  }

  /** Destination (laboratoire, grossiste…) : les adhérents d'abord (si l'un est à moins de rayon_adherent_km), sinon la plus proche.
      Si le patient a choisi « mon laboratoire » (choix.id), c'est lui, toujours. */
  function destination(lieux, position, service, choix) {
    if (choix && choix.id) return lieux.find(l => l.id === choix.id) || { id: null, nom: choix.nom, choisi_par_patient: true };
    const exclus = service.exclure_specialites || [];
    const ok = lieux.filter(l => l.lat != null && !(l.specialites || []).some(s => exclus.includes(s)))
      .map(l => ({ lieu: l, km: distanceKm(position, l) })).sort((a, b) => a.km - b.km);
    const adh = ok.find(x => x.lieu.adherent && !x.lieu.bloque && x.km <= (service.rayon_adherent_km || 8));
    const r = adh || ok[0];
    return r ? Object.assign({}, r.lieu, { km: Math.round(r.km * 10) / 10 }) : null;
  }

  /** Nouvelle demande. */
  function creerDemande(service, d, maintenant) {
    return { id: d.id, service: service.id, position: d.position, adresse: d.adresse || "", nom: d.nom, tel: d.tel,
      frequence: d.frequence || "une-fois", rappel_ok: !!d.rappel_ok, cree: maintenant, statut: "recherche",
      propositions: [], pro: null, destination: null };
  }

  /** Fait avancer la demande : envoie au pro suivant si personne n'attend, expire celui dont le délai est passé.
      Rend la demande mise à jour + la liste des notifications à envoyer (le serveur ou la page d'essai les envoie). */
  function avancer(demande, pros, service, maintenant) {
    const d = JSON.parse(JSON.stringify(demande)), notifs = [];
    if (d.statut !== "recherche") return { demande: d, notifs };
    const delai = (service.delai_min || 15) * 60000;
    const enCours = d.propositions.find(p => p.statut === "attente");
    if (enCours && maintenant - enCours.envoyee < delai) return { demande: d, notifs };
    if (enCours) { enCours.statut = "expiree"; enCours.fin = maintenant; }
    const deja = d.propositions.map(p => p.pro);
    const c = candidats(pros, d.position, deja)[0];
    if (!c) { d.statut = "personne"; notifs.push({ a: "patient", type: "personne", demande: d.id }); return { demande: d, notifs }; }
    d.propositions.push({ pro: c.pro.id, km: Math.round(c.km * 10) / 10, envoyee: maintenant, statut: "attente" });
    notifs.push({ a: c.pro.id, type: "nouvelle-demande", demande: d.id, km: Math.round(c.km * 10) / 10, expire: maintenant + delai });
    return { demande: d, notifs };
  }

  /** Réponse du pro. « accepte » : demande confiée, destination choisie, patient prévenu. « refuse » : le suivant tout de suite. */
  function repondre(demande, proId, reponse, pros, lieux, service, maintenant, choixDestination) {
    const d = JSON.parse(JSON.stringify(demande));
    const p = d.propositions.find(x => x.pro === proId && x.statut === "attente");
    if (!p || d.statut !== "recherche") return { demande: d, notifs: [], erreur: "plus-disponible" };
    p.fin = maintenant;
    if (reponse === "accepte") {
      p.statut = "acceptee"; d.statut = "confiee"; d.pro = proId;
      d.destination = service.destination ? destination(lieux, d.position, service, choixDestination) : null;
      return { demande: d, notifs: [{ a: "patient", type: "confiee", demande: d.id, pro: proId }] };
    }
    p.statut = "refusee";
    return avancer(d, pros, service, maintenant);
  }

  /** Le patient confirme la visite (« l'infirmier est venu »). Seule une visite confirmée compte pour notre part. */
  function confirmerVisite(demande, venu, maintenant) {
    const d = JSON.parse(JSON.stringify(demande));
    if (d.statut !== "confiee") return d;
    d.statut = venu ? "faite" : "non-venue"; d.confirmee = maintenant;
    if (venu && d.frequence !== "une-fois") d.prochain_rappel = prochaineDate(maintenant, d.frequence, 3);
    return d;
  }

  /** Date du rappel : prochaine analyse moins « jours_avant » jours. */
  const MOIS = { "1-mois": 1, "3-mois": 3, "6-mois": 6, "1-an": 12 };
  function prochaineDate(depuis, frequence, joursAvant) {
    const t = new Date(depuis); t.setMonth(t.getMonth() + (MOIS[frequence] || 0)); return t.getTime() - joursAvant * 86400000;
  }

  /** Ce que chaque pro (et chaque destination adhérente) nous doit : visites FAITES et pas encore payées. */
  function parts(demandes, service) {
    const pros = {}, lieux = {};
    for (const d of demandes) {
      if (d.statut !== "faite" || d.paye) continue;
      pros[d.pro] = (pros[d.pro] || 0) + (service.part_pro || 0);
      if (d.destination && d.destination.adherent) lieux[d.destination.id] = (lieux[d.destination.id] || 0) + (service.part_destination || 0);
    }
    return { pros, lieux };
  }

  /** Pros à bloquer : dette plus vieille que « jours_retard » (date de la plus ancienne visite non payée). */
  function aBloquer(demandes, maintenant, joursRetard) {
    const vieux = {};
    for (const d of demandes) if (d.statut === "faite" && !d.paye) vieux[d.pro] = Math.min(vieux[d.pro] || Infinity, d.confirmee);
    return Object.keys(vieux).filter(id => maintenant - vieux[id] > joursRetard * 86400000);
  }

  /** QUALITÉ (Ahmed 21/12/2026 : « un service qui mesure la qualité de notre service »).
      Après la visite, le patient donne une note de 1 à 5, dit si le pro était à l'heure, et peut écrire un mot. */
  function noterVisite(demande, avis, maintenant) {
    const d = JSON.parse(JSON.stringify(demande));
    const n = Math.max(1, Math.min(5, Math.round(+avis.note || 0)));
    d.avis = { note: n, a_l_heure: avis.a_l_heure !== false, mot: String(avis.mot || "").slice(0, 500), date: maintenant };
    return d;
  }

  /** Les chiffres de qualité d'un ensemble de demandes (tout le service, ou un seul pro avec proId).
      delai_acceptation_min : temps entre la demande et le « oui » d'un pro (médiane) ; passages : pros sollicités avant le oui. */
  function indicateurs(demandes, proId) {
    const ds = proId ? demandes.filter(d => d.pro === proId || (d.propositions || []).some(p => p.pro === proId)) : demandes;
    const acceptees = ds.filter(d => d.pro && (!proId || d.pro === proId));
    const delais = acceptees.map(d => { const p = d.propositions.find(x => x.statut === "acceptee"); return p ? (p.fin - d.cree) / 60000 : null; })
      .filter(x => x != null).sort((a, b) => a - b);
    const notes = ds.filter(d => d.avis && (!proId || d.pro === proId)).map(d => d.avis);
    const pc = (a, b) => b ? Math.round(100 * a / b) : null;
    const props = proId ? ds.flatMap(d => d.propositions.filter(p => p.pro === proId)) : [];
    return {
      demandes: ds.length,
      sans_pro_pc: proId ? null : pc(ds.filter(d => d.statut === "personne").length, ds.length),
      delai_acceptation_min: delais.length ? Math.round((delais[Math.floor((delais.length - 1) / 2)] + delais[Math.ceil((delais.length - 1) / 2)]) / 2) : null,
      passages_moyens: acceptees.length ? Math.round(10 * acceptees.reduce((s, d) => s + d.propositions.length, 0) / acceptees.length) / 10 : null,
      reponse_pc: proId ? pc(props.filter(p => p.statut === "acceptee" || p.statut === "refusee").length, props.length) : null,
      venue_pc: pc(ds.filter(d => d.statut === "faite" && (!proId || d.pro === proId)).length,
        ds.filter(d => (d.statut === "faite" || d.statut === "non-venue") && (!proId || d.pro === proId)).length),
      note_moyenne: notes.length ? Math.round(10 * notes.reduce((s, a) => s + a.note, 0) / notes.length) / 10 : null,
      a_l_heure_pc: pc(notes.filter(a => a.a_l_heure).length, notes.length),
      avis: notes.length,
      mauvais_avis: notes.filter(a => a.note <= 2).length
    };
  }

  /** Pros à surveiller : note moyenne < seuil sur au moins 3 avis, ou une absence (« pas venu »). Ahmed décide quoi faire. */
  function aSurveiller(demandes, seuil) {
    const ids = [...new Set(demandes.map(d => d.pro).filter(Boolean))];
    return ids.map(id => ({ pro: id, ...indicateurs(demandes, id) }))
      .filter(x => (x.avis >= 3 && x.note_moyenne < (seuil || 3.5)) || demandes.some(d => d.pro === x.pro && d.statut === "non-venue"));
  }

  const api = { distanceKm, candidats, destination, creerDemande, avancer, repondre, confirmerVisite, prochaineDate, parts, aBloquer, noterVisite, indicateurs, aSurveiller };
  if (typeof module === "object" && module.exports) module.exports = api; else racine.Relation = api;
})(typeof self !== "undefined" ? self : this);
