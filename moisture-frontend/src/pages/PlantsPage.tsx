import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import type { Plant } from '../lib/types'; // or from ../lib/types if you split types
import { listPlants, deletePlant as apiDeletePlant } from '../lib/api.base';
import { PlantCreateForm } from '../components/PlantCreateForm';
import PlantCard from '../components/PlantCard';
import { useRealtime } from '../hooks/useRealtime';

type ListResult = {
  total: number;
  offset: number;
  limit: number;
  items: Plant[];
};

const SORT_FIELDS = [
  { value: 'name', label: 'Nimi' },
  { value: 'species', label: 'Laji' },
  { value: 'createdAt', label: 'Luotu' },
  { value: 'updatedAt', label: 'Muokattu' },
  { value: 'moisture', label: 'Kosteus' },
  { value: 'battery', label: 'Akku' },
] as const;

export default function PlantsPage() {
  const [params, setParams] = useSearchParams();

  // --- URL-synkronoidut suodattimet ---
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? ''; // ok|fault|offline|""
  const watering = params.get('watering') ?? ''; // true|false|""
  const species = params.get('species') ?? '';
  const sort = params.get('sort') ?? 'name';
  const order = params.get('order') ?? 'asc';
  const offset = Number(params.get('offset') ?? 0);
  const limit = Number(params.get('limit') ?? 12);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value === '' || value == null) next.delete(key);
    else next.set(key, value);
    // reset offset when filters/sort change
    if (
      ['q', 'status', 'watering', 'species', 'sort', 'order', 'limit'].includes(
        key
      )
    ) {
      next.set('offset', '0');
    }
    setParams(next, { replace: true });
  }

  // --- Näkymän tila ---
  const [data, setData] = useState<ListResult>({
    total: 0,
    offset: 0,
    limit,
    items: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setErr] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const resp = await listPlants({
          q: q || undefined,
          status: status || undefined,
          watering: watering ? watering === 'true' : undefined,
          species: species || undefined,
          sort,
          order,
          offset,
          limit,
        });
        if (mounted) setData(resp);
      } catch (e: any) {
        if (mounted) setErr('Virhe ladattaessa kasvilistaa');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [q, status, watering, species, sort, order, offset, limit]);

  const realtime = useRealtime({
    enabledDefault: false, // default OFF; change to true if desired
    storageKey: 'realtime.enabled',
    handlers: {
      'plant-updated': (p: Plant) => {
        setData((prev) => {
          const exists = prev.items.some((x) => x.id === p.id);
          const items = exists
            ? prev.items.map((x) => (x.id === p.id ? p : x))
            : prev.items;
          return { ...prev, items };
        });
      },
      'plant-deleted': (id: number) =>
        setData((prev) => ({
          ...prev,
          items: prev.items.filter((x) => x.id !== id),
        })),
    },
  });

  // Paginointi
  const canPrev = offset > 0;
  const canNext = offset + data.items.length < data.total;
  function goPrev() {
    if (!canPrev) return;
    updateParam('offset', String(Math.max(0, offset - limit)));
  }
  function goNext() {
    if (!canNext) return;
    updateParam('offset', String(offset + limit));
  }

  // Poisto & togglaus callbackit korteille (optimistinen)
  async function handleDelete(id: number) {
    const old = data.items;
    setData((prev) => ({
      ...prev,
      items: prev.items.filter((x) => x.id !== id),
    }));
    try {
      await apiDeletePlant(id);
      // socket 'plant-deleted' myös saapuu ja ylläpitää listausta
    } catch {
      // palauta entinen tila virheen sattuessa
      setData((prev) => ({ ...prev, items: old }));
      alert('Poisto epäonnistui');
    }
  }

  /*
  async function handleToggle(id: number) {
    try {
      const updated = await apiToggleWatering(id);
      setData((prev) => ({
        ...prev,
        items: prev.items.map((x) => (x.id === id ? updated : x)),
      }));
    } catch {
      alert('Kastelun vaihto epäonnistui');
    }
  }
  */

  // Luonti: prepend uusi kasvi listan alkuun (ja nollaa offset 0:ssa)
  function handleCreated(p: Plant) {
    // jos listataan “offset=0”, lisää heti; muuten anna käyttäjän nähdä seuraavalla sivulla
    if (offset === 0) {
      setData((prev) => ({
        ...prev,
        items: [p, ...prev.items].slice(0, prev.limit),
        total: prev.total + 1,
      }));
    } else {
      // jos muu sivu → nollaa sivutus ja hae uusiksi
      updateParam('offset', '0');
    }
  }

  const pageInfo = useMemo(() => {
    const from = data.total === 0 ? 0 : offset + 1;
    const to = offset + data.items.length;
    return `${from}-${to} / ${data.total}`;
  }, [data.total, data.items.length, offset]);

  return (
    <div className="mx-auto max-w-6xl p-4">
      {/* Header / Navbar spacer */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Kasvit</h1>
        <Link to="/" className="btn btn-ghost btn-sm">
          Etusivu
        </Link>
      </div>

      {/* Realtime toggle + status badge */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm opacity-70">Reaaliaikaiset päivitykset</span>
          <input
            type="checkbox"
            className="toggle toggle-primary"
            checked={realtime.enabled}
            onChange={(e) => realtime.setEnabled(e.target.checked)}
            aria-label="Realtime toggle"
          />
        </div>
        <div
          className={`badge ${
            realtime.connected ? 'badge-success' : 'badge-ghost'
          }`}
          title={realtime.connected ? 'Yhteys aktiivinen' : 'Ei yhteyttä'}
        >
          {realtime.connected ? 'Live' : 'Idle'}
        </div>
      </div>

      {/* Suodatusrivi */}
      <div className="card bg-base-100 shadow mb-4">
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <input
              className="input input-bordered w-full"
              placeholder="Haku (nimi, laji, sijainti...)"
              value={q}
              onChange={(e) => updateParam('q', e.target.value)}
            />
            <select
              className="select select-bordered w-full"
              value={status}
              onChange={(e) => updateParam('status', e.target.value)}
            >
              <option value="">Tila: Kaikki</option>
              <option value="ok">ok</option>
              <option value="fault">fault</option>
              <option value="offline">offline</option>
            </select>
            <select
              className="select select-bordered w-full"
              value={watering}
              onChange={(e) => updateParam('watering', e.target.value)}
            >
              <option value="">Kastelu: Kaikki</option>
              <option value="true">Kyllä</option>
              <option value="false">Ei</option>
            </select>
            <input
              className="input input-bordered w-full"
              placeholder="Laji (tarkka)"
              value={species}
              onChange={(e) => updateParam('species', e.target.value)}
            />
            <select
              className="select select-bordered w-full"
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
            >
              {SORT_FIELDS.map((f) => (
                <option
                  key={f.value}
                  value={f.value}
                >{`Järjestä: ${f.label}`}</option>
              ))}
            </select>
            <select
              className="select select-bordered w-full"
              value={order}
              onChange={(e) => updateParam('order', e.target.value)}
            >
              <option value="asc">Nouseva</option>
              <option value="desc">Laskeva</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 justify-between mt-3">
            <div className="flex items-center gap-2">
              <span className="text-sm opacity-70">{pageInfo}</span>
              <select
                className="select select-bordered select-sm"
                value={String(limit)}
                onChange={(e) => updateParam('limit', e.target.value)}
              >
                {[6, 12, 24, 48].map((n) => (
                  <option key={n} value={n}>
                    {n} / sivu
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <button
                className="btn btn-sm"
                disabled={!canPrev}
                onClick={goPrev}
              >
                « Edellinen
              </button>
              <button
                className="btn btn-sm"
                disabled={!canNext}
                onClick={goNext}
              >
                Seuraava »
              </button>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  setParams(new URLSearchParams(), { replace: true })
                }
              >
                Tyhjennä suodattimet
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lataus / virheet */}
      {loading && <div className="alert alert-info mb-4">Ladataan…</div>}
      {error && <div className="alert alert-error mb-4">{error}</div>}

      {/* Lista */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.items.map((p) => (
          <PlantCard
            key={p.id}
            plant={p}
            onDeleted={handleDelete}
            onUpdated={() => console.log('test')}
          />
        ))}
      </div>

      {/* Tyhjä tila */}
      {!loading && data.items.length === 0 && (
        <div className="alert alert-info mt-4">
          Ei tuloksia valituilla suodattimilla.
        </div>
      )}

      {/* Luontilomake */}
      <div className="mb-6 mt-6">
        <PlantCreateForm onCreated={handleCreated} />
      </div>
    </div>
  );
}
