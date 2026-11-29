// TMDB falso do e2e (compose.e2e.yaml). Só o necessário para o e-mail de lançamentos:
// /movie/:id responde 404 (como antes, com o token dummy) exceto no filme do teste.
import { createServer } from 'node:http';

export const LIKED_MOVIE_ID = 990001;

const routes = {
  '/genre/movie/list': {
    genres: [
      { id: 28, name: 'Ação' },
      { id: 18, name: 'Drama' },
    ],
  },
  '/movie/now_playing': {
    results: [
      {
        id: 990101,
        title: 'Lançamento de Ação',
        release_date: '2026-11-01',
        genre_ids: [28],
      },
      {
        id: 990102,
        title: 'Lançamento de Drama',
        release_date: '2026-11-02',
        genre_ids: [18],
      },
    ],
  },
  [`/movie/${LIKED_MOVIE_ID}`]: {
    id: LIKED_MOVIE_ID,
    title: 'Filme de Ação Curtido',
    release_date: '2020-01-01',
    overview: '',
    genres: [{ id: 28, name: 'Ação' }],
    credits: { cast: [] },
  },
};

createServer((req, res) => {
  const path = new URL(req.url, 'http://x').pathname.replace(/^\/3/, '');
  const body = routes[path];
  res.writeHead(body ? 200 : 404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body ?? {}));
}).listen(4010);
