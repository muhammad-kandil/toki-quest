/* Mock-only helpers: flat-vector cast for the review mocks (not production code). */
window.Cast = (function () {
  const SK = { a: '#c98b62', s: '#e2ad84', o: '#8d5a3b', m: '#d49a73' };
  function face(cx, cy, r, o) {
    // o: {skin, turn (-1 left..1 right), mood: eager|unsure|away|warm, hair, shayla, shaylaCol}
    const t = o.turn || 0, ex = cx + t * r * 0.28, s = r / 22;
    let g = '';
    if (o.shayla) {
      g += `<path d="M${cx - r * 1.25} ${cy + r * 1.9} Q${cx - r * 1.35} ${cy - r * 1.35} ${cx} ${cy - r * 1.32} Q${cx + r * 1.35} ${cy - r * 1.35} ${cx + r * 1.25} ${cy + r * 1.9} Z" fill="${o.shaylaCol || '#fbfaf7'}" stroke="${o.shaylaEdge || '#e6e0d6'}" stroke-width="${1.2 * s}"/>`;
    }
    g += `<ellipse cx="${cx}" cy="${cy}" rx="${r * 0.92}" ry="${r}" fill="${o.skin}"/>`;
    if (!o.shayla) {
      g += `<ellipse cx="${cx - t * r * 0.7}" cy="${cy + r * 0.1}" rx="${r * 0.16}" ry="${r * 0.24}" fill="${o.skin}"/>`; // ear
      g += `<path d="M${cx - r * 0.95} ${cy - r * 0.05} Q${cx - r * 1.0} ${cy - r * 1.15} ${cx + r * 0.05} ${cy - r * 1.08} Q${cx + r * 0.95} ${cy - r * 1.05} ${cx + r * 0.95} ${cy - r * 0.1} Q${cx + r * 0.55} ${cy - r * 0.62} ${cx + t * r * 0.3} ${cy - r * 0.55} Q${cx - r * 0.5} ${cy - r * 0.62} ${cx - r * 0.95} ${cy - r * 0.05} Z" fill="${o.hair || '#2a1d17'}"/>`;
    } else {
      g += `<path d="M${cx - r * 0.98} ${cy - r * 0.05} Q${cx - r * 0.9} ${cy - r * 1.05} ${cx} ${cy - r * 1.05} Q${cx + r * 0.9} ${cy - r * 1.05} ${cx + r * 0.98} ${cy - r * 0.05} Q${cx + r * 0.6} ${cy - r * 0.78} ${cx} ${cy - r * 0.8} Q${cx - r * 0.6} ${cy - r * 0.78} ${cx - r * 0.98} ${cy - r * 0.05} Z" fill="${o.shaylaCol || '#fbfaf7'}"/>`;
    }
    const eyY = cy + r * 0.08, dx = r * 0.36, eyR = r * 0.11;
    const look = o.mood === 'down' ? r * 0.06 : 0;
    const gx = t * r * 0.06;
    g += `<ellipse cx="${ex - dx}" cy="${eyY + look}" rx="${eyR}" ry="${o.mood === 'down' ? eyR * 0.55 : eyR * 1.25}" fill="#231b2e"/>`;
    g += `<ellipse cx="${ex + dx}" cy="${eyY + look}" rx="${eyR}" ry="${o.mood === 'down' ? eyR * 0.55 : eyR * 1.25}" fill="#231b2e"/>`;
    if (o.mood !== 'down') {
      g += `<circle cx="${ex - dx + gx + eyR * 0.35}" cy="${eyY - eyR * 0.45}" r="${eyR * 0.38}" fill="#fff"/><circle cx="${ex + dx + gx + eyR * 0.35}" cy="${eyY - eyR * 0.45}" r="${eyR * 0.38}" fill="#fff"/>`;
    }
    const bw = r * 0.26, by = cy - r * 0.22;
    const brow = {
      eager: [[-1, 0.06], [1, 0.06]], warm: [[-1, 0.02], [1, 0.02]],
      unsure: [[-1, -0.1], [1, -0.1]], down: [[-1, -0.08], [1, -0.08]], away: [[-1, 0], [1, 0.08]],
    }[o.mood || 'warm'];
    brow.forEach(([side, tilt]) => {
      const bx = ex + side * dx;
      g += `<path d="M${bx - bw} ${by + side * tilt * r * 0.6} Q${bx} ${by - r * 0.07} ${bx + bw} ${by - side * tilt * r * 0.6}" stroke="#2a1d17" stroke-width="${2 * s}" fill="none" stroke-linecap="round"/>`;
    });
    const my = cy + r * 0.52;
    const mouth = {
      eager: `<path d="M${ex - r * 0.26} ${my - r * 0.04} Q${ex} ${my + r * 0.3} ${ex + r * 0.26} ${my - r * 0.04} Z" fill="#7a2f2a"/>`,
      warm: `<path d="M${ex - r * 0.24} ${my} Q${ex} ${my + r * 0.2} ${ex + r * 0.24} ${my}" stroke="#7a2f2a" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>`,
      unsure: `<path d="M${ex - r * 0.18} ${my + r * 0.08} Q${ex} ${my - r * 0.04} ${ex + r * 0.18} ${my + r * 0.06}" stroke="#7a2f2a" stroke-width="${2 * s}" fill="none" stroke-linecap="round"/>`,
      down: `<path d="M${ex - r * 0.14} ${my + r * 0.06} L${ex + r * 0.14} ${my + r * 0.04}" stroke="#7a2f2a" stroke-width="${2 * s}" stroke-linecap="round"/>`,
      away: `<path d="M${ex - r * 0.12} ${my + r * 0.04} Q${ex} ${my + r * 0.1} ${ex + r * 0.14} ${my + r * 0.02}" stroke="#7a2f2a" stroke-width="${2 * s}" fill="none" stroke-linecap="round"/>`,
    }[o.mood || 'warm'];
    g += mouth;
    g += `<ellipse cx="${ex - dx - r * 0.12}" cy="${cy + r * 0.38}" rx="${r * 0.14}" ry="${r * 0.08}" fill="#e2775f" opacity=".28"/><ellipse cx="${ex + dx + r * 0.12}" cy="${cy + r * 0.38}" rx="${r * 0.14}" ry="${r * 0.08}" fill="#e2775f" opacity=".28"/>`;
    return g;
  }
  const people = {
    ahmed: { skin: SK.a, hair: '#24160f', mood: 'eager', turn: -0.5, shirt: '#f4f6fb', trim: '#3d7be0' },
    sara: { skin: SK.s, shayla: true, mood: 'down', turn: -0.2, shirt: '#2d3a66', trim: '#18a993' },
    omar: { skin: SK.o, hair: '#120c0a', mood: 'away', turn: 0.75, shirt: '#f4f6fb', trim: '#f0a62a' },
    mariam: { skin: SK.m, shayla: true, shaylaCol: '#2a2240', shaylaEdge: '#5a3f9e', mood: 'warm', turn: 0.4 },
  };
  function avatar(id, size) {
    const p = people[id];
    const bg = { ahmed: '#dfe9fb', sara: '#d6f4ee', omar: '#fdefd3', mariam: '#ece8f7' }[id];
    return `<svg width="${size}" height="${size}" viewBox="0 0 60 60"><circle cx="30" cy="30" r="30" fill="${bg}"/><clipPath id="c${id}${size}"><circle cx="30" cy="30" r="30"/></clipPath><g clip-path="url(#c${id}${size})"><path d="M6 64 Q8 44 30 43 Q52 44 54 64Z" fill="${p.shirt || '#1f1a2e'}"/>${face(30, 28, 15, p)}</g></svg>`;
  }
  return { face, people, avatar };
})();
