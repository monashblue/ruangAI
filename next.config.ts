import { withPayload } from '@payloadcms/next/withPayload'
import { securityHeaders } from './src/lib/security'

export default withPayload({
  poweredByHeader: false,
  headers: async () => securityHeaders(process.env),
})
