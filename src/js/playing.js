// Co právě hraje: čisté funkce pro text stavu dlaždice (zkouška i rodič). Bez prohlížeče, testuje Node.

// Text „co hraje“ ze stavu přehrávače Spotify (Web Playback SDK, player_state_changed). Bez stavu prázdný.
export function spotifyNowPlaying(state) {
  const track = state && state.track_window && state.track_window.current_track;
  if (!track || !track.name) return '';
  const album = track.album && track.album.name;
  return album ? `„${track.name}“ z alba „${album}“` : `„${track.name}“`;
}

// Jaký detail zapsat k výsledku dlaždice. Stav „hraje“ starý text chyby vždy přepíše (i prázdným),
// jiný stav jen neprázdným textem. null = detail neměnit.
export function resultDetail(status, detail) {
  if (status === 'hraje') return detail ? String(detail) : '';
  return detail ? String(detail) : null;
}
