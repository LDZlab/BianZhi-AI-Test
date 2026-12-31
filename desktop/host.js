import { start } from './server.js'
process.stdin.on('end', () => process.exit(0))
process.stdin.resume()
const service = await start(0)
console.log(service.address().port)
