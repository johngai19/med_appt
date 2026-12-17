import net from 'net';

// Minimal CONNECT relay: listens locally, forwards CONNECT to the egress
// proxy at 198.19.0.1:3128 (which accepts plain CONNECT from local
// processes), then pipes bytes both ways.
const EGRESS_HOST = '198.19.0.1';
const EGRESS_PORT = 3128;

const server = net.createServer((client) => {
  client.once('data', (chunk) => {
    const text = chunk.toString('latin1');
    const firstLine = text.split('\r\n')[0];
    const m = firstLine.match(/^CONNECT\s+(\S+)\s+HTTP/i);
    if (!m) {
      client.end('HTTP/1.1 405 Method Not Allowed\r\n\r\n');
      return;
    }
    const target = m[1];
    const upstream = net.connect(EGRESS_PORT, EGRESS_HOST, () => {
      upstream.write(`CONNECT ${target} HTTP/1.1\r\nHost: ${target}\r\n\r\n`);
    });
    let buf = Buffer.alloc(0);
    const onData = (d) => {
      buf = Buffer.concat([buf, d]);
      const idx = buf.indexOf('\r\n\r\n');
      if (idx === -1) return;
      const head = buf.slice(0, idx).toString('latin1');
      const rest = buf.slice(idx + 4);
      upstream.removeListener('data', onData);
      if (/ 200/.test(head.split('\r\n')[0])) {
        client.write('HTTP/1.1 200 Connection Established\r\n\r\n');
        if (rest.length) client.write(rest);
        upstream.pipe(client);
        client.pipe(upstream);
      } else {
        client.end('HTTP/1.1 502 Bad Gateway\r\n\r\n');
        upstream.end();
      }
    };
    upstream.on('data', onData);
    upstream.on('error', () => client.destroy());
    client.on('error', () => upstream.destroy());
  });
});

server.listen(18080, '127.0.0.1', () => {
  console.log('relay listening on 127.0.0.1:18080');
});
