import { createServer } from 'net'

export async function findAvailablePort(startPort: number = 3000, maxPort: number = 65535): Promise<number> {
  return new Promise((resolve, reject) => {
    const tryPort = (port: number) => {
      if (port > maxPort) {
        reject(new Error(`No available ports found between ${startPort} and ${maxPort}`))
        return
      }

      const server = createServer()
      
      server.listen(port, () => {
        server.close(() => {
          resolve(port)
        })
      })
      
      server.on('error', (err: any) => {
        if (err.code === 'EADDRINUSE') {
          tryPort(port + 1)
        } else {
          reject(err)
        }
      })
    }

    tryPort(startPort)
  })
}

export async function findAvailablePorts(count: number = 2, startPort: number = 3000): Promise<number[]> {
  const ports: number[] = []
  let currentPort = startPort

  for (let i = 0; i < count; i++) {
    const availablePort = await findAvailablePort(currentPort)
    ports.push(availablePort)
    currentPort = availablePort + 1
  }

  return ports
}