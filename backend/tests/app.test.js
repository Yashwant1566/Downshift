import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'

const secret = 'test-secret-that-is-at-least-thirty-two-bytes-long'

function makeApp() {
  /** @type {{id: string, email: string, password_hash: string}[]} */
  const users = []
  /** @type {import('../src/auth.js').AuthPool} */
  const pool = {
    async query(sql, values = []) {
      if (sql.includes('INSERT INTO downshift_users')) {
        const [email, password_hash] = values
        if (users.some(user => user.email === email)) {
          throw Object.assign(new Error('duplicate email'), { code: '23505' })
        }
        const user = { id: `user-${users.length + 1}`, email, password_hash }
        users.push(user)
        return { rows: [user] }
      }
      if (sql.includes('SELECT id, email, password_hash')) {
        const rows = users.filter(user => user.email === values[0])
        return { rows }
      }
      throw new Error(`Unexpected query: ${sql}`)
    },
  }

  return { app: createApp({ pool, jwtSecret: secret }), users }
}

describe('authentication API', () => {
  it('confirms that the API is available', async () => {
    const { app } = makeApp()
    const response = await request(app).get('/api/health')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ status: 'ok' })
  })

  it('creates an account and returns the signed-in user without exposing the password hash', async () => {
    const { app, users } = makeApp()
    const response = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'Person@Example.com', password: 'correct horse battery staple' })

    expect(response.status).toBe(201)
    expect(response.body.user).toEqual({ id: 'user-1', email: 'person@example.com' })
    expect(response.headers['set-cookie'][0]).toContain('HttpOnly')
    expect(users[0].password_hash).not.toBe('correct horse battery staple')
  })

  it('rejects weak passwords and duplicate email addresses', async () => {
    const { app } = makeApp()
    const weak = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'person@example.com', password: 'short' })
    expect(weak.status).toBe(400)

    await request(app)
      .post('/api/auth/signup')
      .send({ email: 'person@example.com', password: 'correct horse battery staple' })
    const duplicate = await request(app)
      .post('/api/auth/signup')
      .send({ email: 'PERSON@example.com', password: 'correct horse battery staple' })
    expect(duplicate.status).toBe(409)
  })

  it('authenticates, identifies the cookie session, and logs out', async () => {
    const { app } = makeApp()
    await request(app)
      .post('/api/auth/signup')
      .send({ email: 'person@example.com', password: 'correct horse battery staple' })
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'PERSON@example.com', password: 'correct horse battery staple' })
    expect(login.status).toBe(200)
    expect(login.body.user.email).toBe('person@example.com')

    const cookie = login.headers['set-cookie'][0].split(';')[0]
    const current = await request(app).get('/api/auth/me').set('Cookie', cookie)
    expect(current.status).toBe(200)
    expect(current.body.user.email).toBe('person@example.com')

    const logout = await request(app).post('/api/auth/logout').set('Cookie', cookie)
    expect(logout.status).toBe(204)
    expect(logout.headers['set-cookie'][0]).toContain('Max-Age=0')
    const unauthenticated = await request(app).get('/api/auth/me')
    expect(unauthenticated.status).toBe(401)
  })

  it('does not reveal whether an account exists when login fails', async () => {
    const { app } = makeApp()
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'incorrect password' })
    expect(response.status).toBe(401)
    expect(response.body.error).toBe('Email or password is incorrect.')
  })
})
