function compressImage(data, _quality) {
  try {
    return data
  } catch {
    return data
  }
}

function decompressImage(data) {
  return data
}

function validateDocument(doc) {
  const errors = []

  if (!doc.version) {
    errors.push("Document version is missing")
  }

  if (!doc.elements) {
    errors.push("Elements array is missing")
  } else {
    for (let i = 0; i < doc.elements.length; i++) {
      const element = doc.elements[i]
      if (!element.id) {
        errors.push(`Element at index ${i} has no id`)
      }
      if (!element.type) {
        errors.push(`Element ${element.id} has no type`)
      }
    }
  }

  return errors
}

function migrateDocument(doc) {
  if (doc.version === "1.0") {
    return doc
  }

  return {
    version: "1.0",
    name: doc.name || "Untitled",
    createdAt: doc.createdAt || Date.now(),
    updatedAt: doc.updatedAt || Date.now(),
    canvas: {
      width: doc.canvas?.width || 1920,
      height: doc.canvas?.height || 1080,
      background: doc.canvas?.background || "#ffffff",
    },
    elements: (doc.elements || []).map((el) => ({
      ...el,
      zIndex: el.zIndex ?? 0,
      visible: el.visible ?? true,
      locked: el.locked ?? false,
    })),
    guides: doc.guides || [],
    grid: {
      enabled: doc.grid?.enabled ?? true,
      size: doc.grid?.size ?? 8,
      color: doc.grid?.color ?? "#e5e7eb",
    },
  }
}

function generateId() {
  return crypto.randomUUID()
}

function processCanvasMessage(message) {
  try {
    switch (message.type) {
      case "SERIALIZE": {
        const { document } = message.data
        const result = JSON.stringify(document, null, 2)
        return { type: message.type, id: message.id, result }
      }

      case "DESERIALIZE": {
        const { data } = message.data
        const parsed = JSON.parse(data)
        const migrated = migrateDocument(parsed)
        return { type: message.type, id: message.id, result: migrated }
      }

      case "VALIDATE": {
        const { document } = message.data
        const errors = validateDocument(document)
        return { type: message.type, id: message.id, result: { valid: errors.length === 0, errors } }
      }

      case "MIGRATE": {
        const { document } = message.data
        const migrated = migrateDocument(document)
        return { type: message.type, id: message.id, result: migrated }
      }

      case "COMPRESS_IMAGE": {
        const { data, quality } = message.data
        const result = compressImage(data, quality)
        return { type: message.type, id: message.id, result }
      }

      case "DECOMPRESS_IMAGE": {
        const { data } = message.data
        const result = decompressImage(data)
        return { type: message.type, id: message.id, result }
      }

      case "GENERATE_ID": {
        const result = generateId()
        return { type: message.type, id: message.id, result }
      }

      case "BATCH_SERIALIZE": {
        const { documents } = message.data
        const results = documents.map((doc) => JSON.stringify(doc, null, 2))
        return { type: message.type, id: message.id, result: results }
      }

      default:
        return {
          type: message.type,
          id: message.id,
          result: null,
          error: `Unknown message type: ${message.type}`,
        }
    }
  } catch (error) {
    return {
      type: message.type,
      id: message.id,
      result: null,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

self.onmessage = (e) => {
  const response = processCanvasMessage(e.data)
  self.postMessage(response)
}
