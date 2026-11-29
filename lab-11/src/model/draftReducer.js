import { produce } from 'immer'
import { defaultMilk } from '../data/menu.js'

export const emptyDraft = Object.freeze({
  customerName: '',
  items: Object.freeze([]),
})

export const draftReducer = produce((draft, action) => {
  switch (action.type) {
    case 'customer_changed':
      draft.customerName = action.name
      break

    case 'drink_added':
      draft.items.push({
        id: action.id,
        drink: action.drink,
        size: 'M',
        milk: defaultMilk(action.drink),
        syrups: [],
      })
      break

    case 'size_chosen': {
      const item = draft.items.find((i) => i.id === action.itemId)
      if (item) item.size = action.size
      break
    }

    case 'milk_chosen': {
      const item = draft.items.find((i) => i.id === action.itemId)
      if (item) item.milk = action.milk
      break
    }

    case 'syrup_toggled': {
      const item = draft.items.find((i) => i.id === action.itemId)
      if (!item) break
      const index = item.syrups.indexOf(action.syrup)
      if (index === -1) {
        item.syrups.push(action.syrup)
      } else {
        item.syrups.splice(index, 1)
      }
      break
    }

    case 'item_removed': {
      const index = draft.items.findIndex((i) => i.id === action.itemId)
      if (index !== -1) draft.items.splice(index, 1)
      break
    }

    case 'draft_cleared':
      return emptyDraft

    default:
      throw new Error(`Невідома дія: ${action?.type}`)
  }
})
