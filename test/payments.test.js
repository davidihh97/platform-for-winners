// Pruebas de la lectura de correos del banco: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAmount, readNotification, trustedSender, htmlToText } from '../worker/payments.js';

const env = { BANK_SENDER_DOMAINS: 'pichincha.com,bancoguayaquil.com,produbanco.com', REQUIRE_DKIM: 'true' };
const H = (o) => new Headers(o);

test('montos en formato ecuatoriano y estadounidense', () => {
  assert.equal(parseAmount('60,37'), 6037);
  assert.equal(parseAmount('60.37'), 6037);
  assert.equal(parseAmount('1.060,37'), 106037);
  assert.equal(parseAmount('1,060.37'), 106037);
  assert.equal(parseAmount('60'), 6000);
});

test('transferencia recibida con monto, código y comprobante', () => {
  const r = readNotification('Has recibido una transferencia', 'Monto: USD 60,37\nConcepto: FW7K3QX curso\nNúmero de comprobante: 123456789\nSaldo disponible: $1.234,56');
  assert.deepEqual(r, { incoming: true, amount_cents: 6037, code: 'FW7K3QX', reference: '123456789' });
});

test('el saldo no se confunde con el monto', () => {
  const r = readNotification('Transferencia recibida', 'Saldo disponible: $900,00. Te transfirieron $60,12 desde Banco Guayaquil');
  assert.equal(r.amount_cents, 6012);
});

test('transferencias enviadas se ignoran', () => {
  assert.equal(readNotification('Transferencia realizada', 'Realizaste una transferencia por $60,37').incoming, false);
  assert.equal(readNotification('Notificación', 'Has realizado una transferencia. Valor: $60,37. Se ha acreditado en la cuenta del beneficiario.').incoming, false);
});

test('código escrito con espacios o guion', () => {
  assert.equal(readNotification('Has recibido', 'Descripción: fw-7k3qx').code, 'FW7K3QX');
  assert.equal(readNotification('Has recibido', 'Descripción: FW 7K3QX').code, 'FW7K3QX');
});

test('correo en HTML', () => {
  const t = htmlToText('<table><tr><td>Monto</td><td>$60,37</td></tr><tr><td>Concepto</td><td>FW7K3QX</td></tr></table><p>Has recibido una transferencia</p>');
  const r = readNotification('Aviso', t);
  assert.equal(r.amount_cents, 6037);
  assert.equal(r.code, 'FW7K3QX');
  assert.equal(r.incoming, true);
});

test('solo se confía en el banco con firma DKIM válida', () => {
  const ok = H({ 'authentication-results': 'mx.cloudflare.net; dkim=pass header.d=pichincha.com header.s=s1; spf=pass' });
  assert.equal(trustedSender(env, 'notificaciones@pichincha.com', ok).ok, true);
  assert.equal(trustedSender(env, 'alertas@notificaciones.pichincha.com', ok).ok, true);
  // Remitente falso
  assert.equal(trustedSender(env, 'notificaciones@pichincha.com.evil.com', ok).ok, false);
  // Firma de otro dominio
  const other = H({ 'authentication-results': 'mx.cloudflare.net; dkim=pass header.d=evil.com' });
  assert.equal(trustedSender(env, 'notificaciones@pichincha.com', other).ok, false);
  // Sin firma
  assert.equal(trustedSender(env, 'notificaciones@pichincha.com', H({})).ok, false);
  assert.equal(trustedSender({ ...env, REQUIRE_DKIM: 'false' }, 'notificaciones@pichincha.com', H({})).ok, true);
});
