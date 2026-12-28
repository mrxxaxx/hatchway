const REASONS: [RegExp, string][] = [
  [/REMOTE HOST IDENTIFICATION HAS CHANGED/, '这台主机的指纹和上次不一样。重装过系统或换了机器就会这样；如果都没有，可能有人在冒充它，先别继续'],
  [/Host key verification failed/, '没有确认主机的指纹，所以没有继续'],
  [/Too many authentication failures/, '试的密钥太多，被对方断开。在主机里指定用哪个密钥'],
  [/Permission denied \(([^)]*)\)/, '登录被拒绝。检查用户名、密码或密钥'],
  [/Could not resolve hostname/, '找不到这个地址。检查有没有写错'],
  [/Connection refused/, '对方拒绝连接。检查地址和端口，以及对方有没有开 SSH'],
  [/timed out/, '一直没有回应。检查地址，以及对方是不是开着、有没有被防火墙挡住'],
  [/No route to host|Network is unreachable/, '到不了这个地址。检查网络，或者需不需要跳板机'],
  [/Unable to negotiate/, '双方没有都支持的加密方式，对方的 SSH 可能太旧'],
  [/kex_exchange_identification|banner exchange/, '连上了，但对方没有按 SSH 回应。检查端口，或者对方暂时不接受连接'],
  [/Bad configuration|Bad owner or permissions/, 'SSH 配置文件有问题，下面写了是哪一行'],
]
export const reason = (text: string) => REASONS.find(([re]) => re.test(text))?.[1] ?? ''

export const plain = (s: string) => s.replace(/\[([^\]:]+)\]/g, '$1')
export function parseTrust(text: string) {
  const host = /host '([^']+)'/.exec(text)?.[1] ?? ''
  const [, type = '', print = ''] = /(\S+) key fingerprint is (\S+?)\.?\s/.exec(text) ?? []
  const [, name = host, address = ''] = /^(\S+) \((.+)\)$/.exec(host) ?? []
  const file = /^(ED25519|ECDSA|RSA)$/.test(type) ? `/etc/ssh/ssh_host_${type.toLowerCase()}_key.pub` : ''
  return { host: plain(name) + (address && address !== name ? `（${plain(address)}）` : ''), type, print, file, known: /known by the following other names/.test(text) }
}

export function decode(data: string) {
  try { return new TextDecoder().decode(Uint8Array.from(atob(data), (c) => c.charCodeAt(0))).trim() || '没有连上' } catch { return '没有连上' }
}
