const isNumber = (str: string): boolean =>
  !isNaN(parseFloat(str)) && !isNaN(Number(str) - 0)

const getDocType = (value: string): 'new' | 'old' =>
  isNumber(value) ? 'new' : 'old'

export function getCCValue(data: string): string | null {
  try {
    if (data.includes('\t')) {
      const dataSplited = data.split('\t')
      const lastValue = dataSplited.at(dataSplited.length - 1)
      const typeDoc = getDocType(lastValue ?? '')

      if (typeDoc === 'new' && dataSplited.length >= 5) {
        return dataSplited[0]
      } else if (typeDoc === 'old' && dataSplited.length >= 5) {
        dataSplited[0] = parseInt(dataSplited[0], 10).toString()
        return dataSplited.at(dataSplited.length - 2) ?? null
      }
    }

    if (data.length > 10 && !data.includes('\t')) {
      const possibleCC = data.substring(0, 10)
      if (isNumber(possibleCC)) {
        return parseInt(possibleCC, 10).toString()
      }
    }

    if (data.length > 10 && !data.includes('\t')) {
      const dataCC = data.substring(0, 10)
      try {
        const possibleCC = dataCC.replace(/\D/g, '')
        if (isNumber(possibleCC)) {
          return parseInt(possibleCC, 10).toString()
        }
      } catch {
        return null
      }
    }

    if (isNumber(data)) {
      return data
    }

    return null
  } catch (error) {
    console.error('Error procesando cédula:', error)
    return null
  }
}
