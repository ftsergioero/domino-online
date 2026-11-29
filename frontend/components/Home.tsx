'use client';

import { useEffect, useState } from 'react';
import { savedName, serverUrl, setServerUrl } from '@/lib/useGame';
import type { Ack } from '@/lib/types';
import { Domino } from './Domino';

export function Home({
  connected,
  onCreate,
  onJoin,
}: {
  connected: boolean;
  onCreate: (name: string, target: number) => Promise<Ack>;
  onJoin: (code: string, name: string) => Promise<Ack>;
}) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [target, setTarget] = useState(100);
  const [busy, setBusy] = useState(false);
  const [server, setServer] = useState('');
  const [currentServer, setCurrentServer] = useState('');

  useEffect(() => {
    setName(savedName());
    setCurrentServer(serverUrl());
    setServer(serverUrl());
    const sala = new URLSearchParams(window.location.search).get('sala');
    if (sala) setCode(sala.toUpperCase());
  }, []);

  const run = async (fn: () => Promise<Ack>) => {
    setBusy(true);
    await fn();
    setBusy(false);
  };

  const nameOk = name.trim().length > 0;

  return (
    <main className="home">
      <div className="hero">
        <div className="hero-tiles" aria-hidden>
          <Domino a={9} b={9} size="lg" />
          <Domino a={5} b={3} size="lg" />
          <Domino a={1} b={4} size="lg" />
        </div>
        <h1>Dominó Online</h1>
        <p className="muted">Juega con tus amigos de 2 a 4 jugadores. Con 4, se juega por parejas.</p>
      </div>

      <section className="card">
        <label className="field">
          <span>Tu nombre</span>
          <input
            value={name}
            maxLength={20}
            placeholder="Ej. Sergio"
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </label>

        <div className="split">
          <div className="panel">
            <h2>Crear sala</h2>
            <label className="field">
              <span>Jugar a</span>
              <select value={target} onChange={(e) => setTarget(Number(e.target.value))}>
                {[50, 100, 150, 200].map((v) => (
                  <option key={v} value={v}>
                    {v} puntos
                  </option>
                ))}
              </select>
            </label>
            <button
              className="btn primary"
              disabled={!nameOk || busy || !connected}
              onClick={() => run(() => onCreate(name.trim(), target))}
            >
              Crear sala
            </button>
          </div>

          <div className="panel">
            <h2>Unirse a una sala</h2>
            <label className="field">
              <span>Código</span>
              <input
                value={code}
                maxLength={4}
                placeholder="ABCD"
                className="code-input"
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && nameOk && code.length === 4) run(() => onJoin(code, name.trim()));
                }}
              />
            </label>
            <button
              className="btn"
              disabled={!nameOk || code.length !== 4 || busy || !connected}
              onClick={() => run(() => onJoin(code, name.trim()))}
            >
              Unirse
            </button>
          </div>
        </div>
        {!connected && (
          <p className="warn">
            Conectando con el servidor <code>{currentServer}</code>… Si no conecta, revisa la dirección en
            «Servidor del juego».
          </p>
        )}
      </section>

      <details className="card rules">
        <summary>Servidor del juego {connected ? '🟢' : '🔴'}</summary>
        <p className="muted small">
          Dirección del backend al que se conecta esta página. Si el servidor corre en tu PC y lo compartes con un
          túnel (por ejemplo, Cloudflare Tunnel), pega aquí la dirección https que te dé.
        </p>
        <label className="field">
          <span>Dirección</span>
          <input value={server} placeholder="https://xxxx.trycloudflare.com" onChange={(e) => setServer(e.target.value)} />
        </label>
        <div className="row">
          <button className="btn small" onClick={() => setServerUrl('')}>
            Usar el predeterminado
          </button>
          <button className="btn small primary" disabled={!server.trim()} onClick={() => setServerUrl(server)}>
            Guardar y conectar
          </button>
        </div>
      </details>

      <details className="card rules">
        <summary>Reglas</summary>
        <ul>
          <li>Se juega con las 55 fichas del doble nueve; cada jugador recibe 10.</li>
          <li>Con 4 jugadores se juega por parejas (los compañeros se sientan enfrente) y no hay pozo: las 15 fichas sobrantes quedan fuera.</li>
          <li>Con 2 o 3 jugadores las fichas sobrantes forman el pozo: si no puedes jugar, robas.</li>
          <li>
            Antes de empezar se sortea la salida: todas las fichas boca abajo y un jugador de cada pareja levanta
            una. Sale la pareja de la ficha más alta.
          </li>
          <li>
            La pareja que sale discute la salida: uno pide salir y su compañero tiene que dejarle. Si no se
            ponen de acuerdo, nadie sale. En las siguientes manos sale la pareja que ganó la anterior.
          </li>
          <li>Si no puedes jugar ni robar, pasas automáticamente.</li>
          <li>Quien se queda sin fichas gana la mano y su bando suma los puntos de las fichas que les quedan a los rivales.</li>
          <li>Si el juego se cierra (tranque), gana el jugador con menos puntos en la mano en ese momento.</li>
        </ul>
      </details>
    </main>
  );
}
