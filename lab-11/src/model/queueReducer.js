const nextStatus = { new: 'brewing', brewing: 'ready', ready: 'served' }

/** Початковий стан черги з вкладених замовлень, як їх повертає loadOrders(). */
export function createInitialState(orders) {
  const ordersById = {}
  const orderIds = []
  const customersById = {}
  const customerIds = []
  let lastNumber = 0

  for (const order of orders) {
    lastNumber = Math.max(lastNumber, order.number)
    const { customer, ...restOrder } = order

    ordersById[order.id] = {
      ...restOrder,
      customerId: customer.id,
    }
    orderIds.push(order.id)

    if (!customersById[customer.id]) {
      customersById[customer.id] = { ...customer }
      customerIds.push(customer.id)
    }
  }

  return {
    orders: { byId: ordersById, ids: orderIds },
    customers: { byId: customersById, ids: customerIds },
    lastNumber,
  }
}

export function queueReducer(state, action) {
  switch (action.type) {
    case 'order_placed': {
      const nextNumber = state.lastNumber + 1
      const { customer, items, id } = action.order

      const newOrder = {
        id,
        number: nextNumber,
        status: 'new',
        customerId: customer.id,
        items: items.map((item) => ({ ...item, done: false })),
      }

      const customerExists = Boolean(state.customers.byId[customer.id])

      return {
        ...state,
        lastNumber: nextNumber,
        orders: {
          byId: { ...state.orders.byId, [id]: newOrder },
          ids: [...state.orders.ids, id],
        },
        customers: customerExists
          ? state.customers
          : {
              byId: { ...state.customers.byId, [customer.id]: { ...customer } },
              ids: [...state.customers.ids, customer.id],
            },
      }
    }

    case 'item_toggled': {
      const order = state.orders.byId[action.orderId]
      if (!order) return state

      const updatedOrder = {
        ...order,
        items: order.items.map((item) =>
          item.id === action.itemId ? { ...item, done: !item.done } : item,
        ),
      }

      return {
        ...state,
        orders: {
          ...state.orders,
          byId: { ...state.orders.byId, [action.orderId]: updatedOrder },
        },
      }
    }

    case 'order_advanced': {
      const order = state.orders.byId[action.orderId]
      if (!order) return state

      const updatedOrder = {
        ...order,
        status: nextStatus[order.status],
      }

      return {
        ...state,
        orders: {
          ...state.orders,
          byId: { ...state.orders.byId, [action.orderId]: updatedOrder },
        },
      }
    }

    case 'order_cancelled': {
      const remainingOrders = { ...state.orders.byId }
      delete remainingOrders[action.orderId]

      return {
        ...state,
        orders: {
          byId: remainingOrders,
          ids: state.orders.ids.filter((id) => id !== action.orderId),
        },
      }
    }

    case 'customer_renamed': {
      const customer = state.customers.byId[action.customerId]
      if (!customer) return state

      return {
        ...state,
        customers: {
          ...state.customers,
          byId: {
            ...state.customers.byId,
            [action.customerId]: { ...customer, name: action.name },
          },
        },
      }
    }

    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}

/** Замовлення за id разом із гостем і напоями; undefined, якщо його немає. */
export function selectOrder(state, id) {
  const order = state.orders.byId[id]
  if (!order) return undefined

  const { customerId, ...restOrder } = order
  return {
    ...restOrder,
    customer: state.customers.byId[customerId],
  }
}

/**
 * Замовлення однієї колонки (status) у порядку надходження, кожне разом із
 * гостем і напоями.
 */
export function selectColumn(state, status) {
  return state.orders.ids
    .map((id) => selectOrder(state, id))
    .filter((order) => order && order.status === status)
}
