export type OperatingHours = {
  days: string
  time: string
}

export function parseOperatingHours(value?: string): OperatingHours[] {
  return (value || '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const separator = line.indexOf(':')
      if (separator < 0) return { days: line, time: '' }

      const days = line.slice(0, separator).trim().replace('-', '–')
      const time = line.slice(separator + 1).trim()
      if (!time) return { days, time: '' }
      const range = time.replace(/-/g, '–')
      return { days, time: /\d/.test(range) && !/WIB$/i.test(range) ? range + ' WIB' : range }
    })
}
