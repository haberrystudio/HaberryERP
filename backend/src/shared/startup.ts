export class StartupError extends Error {}

export function databaseOptions(value: string | undefined) {
  const uri = value?.trim()
  if (!uri) throw new StartupError('DATABASE_URL is missing. Set it in backend/.env and restart. Check that the file is not named .env.txt.')
  if (!/^mongodb(?:\+srv)?:\/\//.test(uri) || /[<>\s]/.test(uri)) {
    throw new StartupError('Invalid DATABASE_URL. Use the MongoDB Drivers URI, replace placeholders and percent-encode credentials.')
  }
  const path = uri.split('?')[0].split('://')[1].split('/').slice(1).join('/')
  if (path && !/^[\w-]+$/.test(path)) {
    throw new StartupError('Invalid database path. Use /haberryerp before the query string and encode special characters in credentials.')
  }
  return {uri, options: {serverSelectionTimeoutMS:15000, ...(!path ? {dbName:'haberryerp'} : {})}}
}

// Driver messages can contain credentials or customer data. Print only known diagnostics.
export function startupMessage(error: unknown, stage: string) {
  if (error instanceof StartupError) return error.message
  const e = error as {code?: string | number, message?: string, name?: string} | undefined
  const detail = [e?.name,e?.code,e?.message].join(' ')
  if (/EADDRINUSE/.test(detail)) return 'The API port is in use. Stop the other process or change PORT and frontend API_ORIGIN.'
  if (/ENOTFOUND|EAI_AGAIN|querySrv|queryTxt|ENODATA/i.test(detail)) return 'Atlas DNS lookup failed. Check the cluster hostname, cluster status and DNS connection.'
  if (/authentication failed|bad auth/i.test(detail) || e?.code===18) return 'Atlas rejected the database credentials. Check the database user, encoded password and authSource.'
  if (e?.code===13 || /not authorized/i.test(detail)) return 'MongoDB denied access. Check readWrite and index permissions on the selected database.'
  if ([85,86,11000].includes(Number(e?.code))) return 'Index conflict or duplicate data. Review existing indexes and records before changing data.'
  if (/MongoParseError|URIError|connection string/i.test(detail)) return 'Malformed DATABASE_URL. Check URI syntax and percent-encoding.'
  if (/certificate|TLS|SSL/i.test(detail)) return 'TLS connection failed. Check the system clock, certificates and network.'
  if (/ServerSelection|timed out|ECONN|ETIMEDOUT/i.test(detail)) return 'MongoDB unreachable. Check Atlas IP access, cluster availability and outbound connectivity.'
  return stage + ' failed' + (typeof e?.code==='number' ? ' (code '+e.code+')' : '') + '.'
}
