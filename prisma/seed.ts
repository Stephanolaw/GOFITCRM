import path from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const dbPath = path.join(__dirname, "dev.db");
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function hash(pw: string) {
  return bcrypt.hashSync(pw, 10);
}

async function main() {
  console.log("Clearing existing data…");
  await prisma.awardEntry.deleteMany();
  await prisma.task.deleteMany();
  await prisma.expense.deleteMany();
  await prisma.funnelCard.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.client.deleteMany();
  await prisma.employee.deleteMany();

  console.log("Seeding employees…");
  const employeeSeed = [
    { name: "Виктория Гончарова", role: "ADMIN" as const, email: "owner@gofit.ua", password: "gofit2026", birth: "14.03.1988", phone: "+380 67 111 22 33", passport: "МК 112233", address: "Киев, ул. Хрещатик, 22, кв. 14" },
    { name: "Екатерина Мороз", role: "MANAGER" as const, email: "kate@gofit.ua", password: "manager14", birth: "02.07.1995", phone: "+380 67 222 33 44", passport: "МК 223344", address: "Киев, ул. Саксаганского, 5, кв. 9" },
    { name: "Дмитрий Савчук", role: "SMM" as const, email: "smm@gofit.ua", password: "smm2026", birth: "21.11.1997", phone: "+380 67 333 44 55", passport: "МК 334455", address: "Киев, ул. Владимирская, 45, кв. 2" },
    { name: "Оксана Петрик", role: "SEWER" as const, email: "oksana@gofit.ua", password: "shveya14", birth: "09.05.1990", phone: "+380 67 444 55 66", passport: "МК 445566", address: "Киев, просп. Победы, 12, кв. 31" },
    { name: "Ирина Гончар", role: "SEWER" as const, email: "irina@gofit.ua", password: "shveya15", birth: "17.09.1992", phone: "+380 67 555 66 77", passport: "МК 556677", address: "Киев, ул. Гоголевская, 8, кв. 6" },
    { name: "Людмила Швец", role: "SEWER" as const, email: "lyudmila@gofit.ua", password: "shveya16", birth: "30.01.1985", phone: "+380 67 666 77 88", passport: "МК 667788", address: "Киев, ул. Антоновича, 19, кв. 44" },
    { name: "Наталья Крамар", role: "SEWER" as const, email: "natalia@gofit.ua", password: "shveya17", birth: "12.12.1993", phone: "+380 67 777 88 99", passport: "МК 778899", address: "Киев, ул. Жилянская, 33, кв. 11" },
    { name: "Григорий Литвин", role: "CUTTER" as const, email: "kroy@gofit.ua", password: "kroy14", birth: "25.06.1980", phone: "+380 67 888 99 00", passport: "МК 889900", address: "Киев, ул. Дегтярёвская, 51, кв. 3" },
    { name: "Тамара Осипенко", role: "CUTTER" as const, email: "tamara@gofit.ua", password: "kroy15", birth: "03.04.1989", phone: "+380 67 999 00 11", passport: "МК 990011", address: "Киев, ул. Große Vasylkivska, 100, кв. 7" },
  ];

  const employees: Record<string, { id: string; name: string }> = {};
  for (const e of employeeSeed) {
    const emp = await prisma.employee.create({
      data: {
        name: e.name,
        role: e.role,
        email: e.email,
        passwordHash: hash(e.password),
        birth: e.birth,
        phone: e.phone,
        passport: e.passport,
        address: e.address,
      },
    });
    employees[e.email] = { id: emp.id, name: emp.name };
  }

  const manager = employees["kate@gofit.ua"];
  const cutters = [employees["kroy@gofit.ua"], employees["tamara@gofit.ua"]];
  const sewers = [
    employees["oksana@gofit.ua"],
    employees["irina@gofit.ua"],
    employees["lyudmila@gofit.ua"],
    employees["natalia@gofit.ua"],
  ];

  console.log("Seeding products…");
  const productSeed = [
    {
      name: "Леггинсы Flow",
      category: "SPORT" as const,
      sizesLabel: "XS–L",
      price: 1290,
      stock: 34,
      fabric: "Бифлекс Elite",
      fabricUse: "0.6 м",
      sewTime: "2.5 ч",
      cutter: cutters[0],
      cols: ["Длина", "Талия", "Бёдра", "Шаг"],
      rows: [
        ["XS", "86", "58", "84", "68"],
        ["S", "88", "62", "88", "69"],
        ["M", "90", "66", "92", "70"],
        ["L", "92", "70", "96", "71"],
      ],
    },
    {
      name: "Топ Aria",
      category: "SPORT" as const,
      sizesLabel: "XS–L",
      price: 890,
      stock: 21,
      fabric: "Бифлекс Elite",
      fabricUse: "0.3 м",
      sewTime: "1.5 ч",
      cutter: cutters[1],
      cols: ["Длина", "Грудь", "Талия"],
      rows: [
        ["XS", "38", "78", "60"],
        ["S", "39", "82", "64"],
        ["M", "40", "86", "68"],
        ["L", "41", "90", "72"],
      ],
    },
    {
      name: "Худи Comfort",
      category: "CASUAL" as const,
      sizesLabel: "S–XL",
      price: 1690,
      stock: 8,
      fabric: "Футер трёхнитка",
      fabricUse: "1.4 м",
      sewTime: "3 ч",
      cutter: cutters[0],
      cols: ["Длина", "Грудь", "Рукав"],
      rows: [
        ["S", "62", "96", "60"],
        ["M", "64", "100", "61"],
        ["L", "66", "104", "62"],
        ["XL", "68", "108", "63"],
      ],
    },
    {
      name: "Костюм Motion",
      category: "SPORT" as const,
      sizesLabel: "XS–L",
      price: 2390,
      stock: 15,
      fabric: "Бифлекс Elite",
      fabricUse: "1.1 м",
      sewTime: "4 ч",
      cutter: cutters[1],
      cols: ["Длина", "Грудь", "Талия", "Бёдра"],
      rows: [
        ["XS", "60", "78", "58", "84"],
        ["S", "61", "82", "62", "88"],
        ["M", "62", "86", "66", "92"],
        ["L", "63", "90", "70", "96"],
      ],
    },
    {
      name: "Шорты Flex",
      category: "SPORT" as const,
      sizesLabel: "XS–L",
      price: 690,
      stock: 2,
      fabric: "Бифлекс Elite",
      fabricUse: "0.35 м",
      sewTime: "1 ч",
      cutter: cutters[0],
      cols: ["Длина", "Талия", "Бёдра"],
      rows: [
        ["XS", "32", "58", "84"],
        ["S", "33", "62", "88"],
        ["M", "34", "66", "92"],
        ["L", "35", "70", "96"],
      ],
    },
    {
      name: "Платье Aura",
      category: "CASUAL" as const,
      sizesLabel: "XS–L",
      price: 1990,
      stock: 12,
      fabric: "Вискоза стрейч",
      fabricUse: "1.6 м",
      sewTime: "3.5 ч",
      cutter: cutters[1],
      cols: ["Длина", "Грудь", "Талия", "Бёдра"],
      rows: [
        ["XS", "96", "78", "58", "84"],
        ["S", "98", "82", "62", "88"],
        ["M", "100", "86", "66", "92"],
        ["L", "102", "90", "70", "96"],
      ],
    },
    {
      name: "Лонгслив Pulse",
      category: "SPORT" as const,
      sizesLabel: "XS–L",
      price: 990,
      stock: 27,
      fabric: "Бифлекс Elite",
      fabricUse: "0.5 м",
      sewTime: "2 ч",
      cutter: cutters[0],
      cols: ["Длина", "Грудь", "Рукав"],
      rows: [
        ["XS", "58", "78", "58"],
        ["S", "59", "82", "59"],
        ["M", "60", "86", "60"],
        ["L", "61", "90", "61"],
      ],
    },
    {
      name: "Джоггеры Urban",
      category: "CASUAL" as const,
      sizesLabel: "S–XL",
      price: 1490,
      stock: 0,
      fabric: "Футер трёхнитка",
      fabricUse: "1.2 м",
      sewTime: "2.5 ч",
      cutter: cutters[1],
      cols: ["Длина", "Талия", "Бёдра", "Шаг"],
      rows: [
        ["S", "98", "64", "90", "72"],
        ["M", "100", "68", "94", "73"],
        ["L", "102", "72", "98", "74"],
        ["XL", "104", "76", "102", "75"],
      ],
    },
  ];

  const products: { id: string; name: string; price: number }[] = [];
  for (const p of productSeed) {
    const product = await prisma.product.create({
      data: {
        name: p.name,
        category: p.category,
        sizesLabel: p.sizesLabel,
        price: p.price,
        stock: p.stock,
        fabric: p.fabric,
        fabricUse: p.fabricUse,
        sewTime: p.sewTime,
        cutterId: p.cutter.id,
        sizeChartCols: JSON.stringify(p.cols),
        sizeChartRows: JSON.stringify(p.rows),
      },
    });
    products.push({ id: product.id, name: product.name, price: product.price });
  }

  console.log("Seeding clients…");
  const clientSeed = [
    { name: "Марина Ковальчук", phone: "+380 63 111 11 11", segment: "VIP" as const, channel: "INSTAGRAM" as const, fav: "Спорт" },
    { name: "Юлия Бондаренко", phone: "+380 63 222 22 22", segment: "REGULAR" as const, channel: "SITE" as const, fav: "Кежуал" },
    { name: "Анна Ткаченко", phone: "+380 63 333 33 33", segment: "NEW" as const, channel: "INSTAGRAM" as const, fav: "Спорт" },
    { name: "Ольга Мельник", phone: "+380 63 444 44 44", segment: "DORMANT" as const, channel: "OFFLINE" as const, fav: "Кежуал" },
    { name: "Дарья Шевченко", phone: "+380 63 555 55 55", segment: "VIP" as const, channel: "SITE" as const, fav: "Спорт" },
    { name: "Кристина Павленко", phone: "+380 63 666 66 66", segment: "REGULAR" as const, channel: "INSTAGRAM" as const, fav: "Спорт" },
    { name: "Наталія Руденко", phone: "+380 63 777 77 77", segment: "NEW" as const, channel: "INSTAGRAM" as const, fav: "Кежуал" },
    { name: "Вікторія Лисенко", phone: "+380 63 888 88 88", segment: "REGULAR" as const, channel: "OFFLINE" as const, fav: "Спорт" },
    { name: "Софія Гриценко", phone: "+380 63 999 99 99", segment: "DORMANT" as const, channel: "SITE" as const, fav: "Кежуал" },
    { name: "Тетяна Кравець", phone: "+380 63 101 01 01", segment: "VIP" as const, channel: "INSTAGRAM" as const, fav: "Спорт" },
    { name: "Аліна Захарченко", phone: "+380 63 202 02 02", segment: "NEW" as const, channel: "SITE" as const, fav: "Спорт" },
    { name: "Христина Данилюк", phone: "+380 63 303 03 03", segment: "REGULAR" as const, channel: "INSTAGRAM" as const, fav: "Кежуал" },
  ];

  const clients: { id: string; name: string; phone: string; channel: string }[] = [];
  for (const c of clientSeed) {
    const client = await prisma.client.create({
      data: {
        name: c.name,
        phone: c.phone,
        segment: c.segment,
        channel: c.channel,
        favCategory: c.fav,
      },
    });
    clients.push({ id: client.id, name: client.name, phone: client.phone, channel: client.channel });
  }

  console.log("Seeding historical orders (Feb–Jun 2026)…");
  let orderNumber = 1001;
  const channels = ["INSTAGRAM", "SITE", "OFFLINE"] as const;
  const historicalMonths = [1, 2, 3, 4, 5]; // Feb(1)...Jun(5) 0-indexed months: Jan=0
  // months: Feb=1, Mar=2, Apr=3, May=4, Jun=5 (2026)
  for (const month of historicalMonths) {
    const count = 6 + Math.floor(Math.random() * 4); // 6-9 per month
    for (let i = 0; i < count; i++) {
      const client = pick(clients);
      const product = pick(products);
      const sewer = pick(sewers);
      const cutter = pick(cutters);
      const day = 2 + Math.floor(Math.random() * 24);
      const orderDate = new Date(2026, month, day, 10 + Math.floor(Math.random() * 8), 0);
      const isReturn = Math.random() < 0.06;
      const isDefect = !isReturn && Math.random() < 0.05;
      await prisma.order.create({
        data: {
          number: orderNumber++,
          clientId: client.id,
          clientName: client.name,
          phone: client.phone,
          channel: pick(channels),
          status: isReturn ? "RETURNED" : "DELIVERED",
          orderDate,
          sum: product.price,
          managerId: manager.id,
          cutterId: cutter.id,
          cutDone: true,
          cutDoneAt: new Date(orderDate.getTime() + 1 * 24 * 3600 * 1000),
          sewerId: sewer.id,
          takenAt: orderDate,
          dueDays: 14,
          deliveredAt: new Date(orderDate.getTime() + 6 * 24 * 3600 * 1000),
          defect: isDefect,
          items: {
            create: [
              {
                productId: product.id,
                productName: product.name,
                size: pick(["XS", "S", "M", "L"]),
                qty: 1,
                priceAtOrder: product.price,
              },
            ],
          },
        },
      });
    }
  }

  console.log("Seeding live production-pipeline orders (July 2026)…");
  const july = (day: number, hour = 10) => new Date(2026, 6, day, hour, 0);

  // 2 orders awaiting a cutter
  for (let i = 0; i < 2; i++) {
    const client = pick(clients);
    const product = pick(products);
    await prisma.order.create({
      data: {
        number: orderNumber++,
        clientId: client.id,
        clientName: client.name,
        phone: client.phone,
        channel: pick(channels),
        status: "PAID",
        orderDate: july(1 + i),
        sum: product.price,
        managerId: manager.id,
        measurements: "ОГ 86 · ОТ 64 · ОБ 92 · рост 168",
        dueDays: 14,
        items: {
          create: [{ productId: product.id, productName: product.name, size: "M", qty: 1, priceAtOrder: product.price }],
        },
      },
    });
  }

  // 2 orders currently being cut
  const cuttingOrders: { id: string; number: number }[] = [];
  for (let i = 0; i < 2; i++) {
    const client = pick(clients);
    const product = pick(products);
    const cutter = cutters[i % cutters.length];
    const o = await prisma.order.create({
      data: {
        number: orderNumber++,
        clientId: client.id,
        clientName: client.name,
        phone: client.phone,
        channel: pick(channels),
        status: "PAID",
        orderDate: july(2 + i),
        sum: product.price,
        managerId: manager.id,
        cutterId: cutter.id,
        cutDone: false,
        measurements: "ОГ 88 · ОТ 66 · ОБ 94 · рост 170",
        dueDays: 14,
        items: {
          create: [{ productId: product.id, productName: product.name, size: "S", qty: 1, priceAtOrder: product.price }],
        },
      },
    });
    cuttingOrders.push({ id: o.id, number: o.number });
  }

  // 2 orders: cut done, waiting for a seamstress ("Неразобранное" for sewers)
  const unassignedSewOrders: { id: string; number: number }[] = [];
  for (let i = 0; i < 2; i++) {
    const client = pick(clients);
    const product = pick(products);
    const cutter = cutters[i % cutters.length];
    const o = await prisma.order.create({
      data: {
        number: orderNumber++,
        clientId: client.id,
        clientName: client.name,
        phone: client.phone,
        channel: pick(channels),
        status: "PAID",
        orderDate: july(1 + i),
        sum: product.price * 2,
        managerId: manager.id,
        cutterId: cutter.id,
        cutDone: true,
        cutDoneAt: july(2 + i),
        dueDays: 14,
        items: {
          create: [{ productId: product.id, productName: product.name, size: "L", qty: 2, priceAtOrder: product.price }],
        },
      },
    });
    unassignedSewOrders.push({ id: o.id, number: o.number });
  }

  // 4 orders in the reorderable production queue (assigned to a sewer), with a spread of due statuses
  const queueOrders: { id: string; number: number }[] = [];
  const queueTakenDays = [-35, -12, -3, -1]; // days ago -> overdue / due-soon / fresh spread (14 workdays ≈ 19-20 calendar days)
  for (let i = 0; i < 4; i++) {
    const client = pick(clients);
    const product = pick(products);
    const sewer = sewers[i % sewers.length];
    const takenAt = new Date();
    takenAt.setDate(takenAt.getDate() + queueTakenDays[i]);
    const o = await prisma.order.create({
      data: {
        number: orderNumber++,
        clientId: client.id,
        clientName: client.name,
        phone: client.phone,
        channel: pick(channels),
        status: "PAID",
        orderDate: takenAt,
        sum: product.price,
        managerId: manager.id,
        cutterId: pick(cutters).id,
        cutDone: true,
        sewerId: sewer.id,
        takenAt,
        dueDays: 14,
        queuePos: i + 1,
        items: {
          create: [{ productId: product.id, productName: product.name, size: "M", qty: 1, priceAtOrder: product.price }],
        },
      },
    });
    queueOrders.push({ id: o.id, number: o.number });
  }

  // 1 order in transit (shipped)
  {
    const client = pick(clients);
    const product = pick(products);
    await prisma.order.create({
      data: {
        number: orderNumber++,
        clientId: client.id,
        clientName: client.name,
        phone: client.phone,
        channel: pick(channels),
        status: "SHIPPED",
        orderDate: july(3),
        sum: product.price,
        managerId: manager.id,
        cutterId: pick(cutters).id,
        cutDone: true,
        sewerId: pick(sewers).id,
        takenAt: july(3),
        dueDays: 14,
        payMethod: "Карта",
        payTo: "ФОП Гончарова В.",
        shipOperator: "Нова Пошта",
        shipDestination: "Відділення №22, м. Львів",
        trackNumber: "20450998877661",
        shipStatus: "В дороге",
        items: {
          create: [{ productId: product.id, productName: product.name, size: "S", qty: 1, priceAtOrder: product.price }],
        },
      },
    });
  }

  console.log("Seeding sales funnel…");
  await prisma.funnelCard.createMany({
    data: [
      { stage: "CONTACT", clientName: "Марта Іванчук", phone: "+380 63 450 10 20", items: "Леггинсы Flow (S)", sum: 1290, channel: "INSTAGRAM", position: 0 },
      { stage: "CONTACT", clientName: "Оля Сидорук", phone: "+380 63 450 10 21", items: "Топ Aria (M)", sum: 890, channel: "INSTAGRAM", position: 1 },
      { stage: "CORRESPONDENCE", clientName: "Інна Романюк", phone: "+380 63 450 10 22", items: "Костюм Motion (S)", sum: 2390, channel: "SITE", position: 0 },
      { stage: "PAYMENT", clientName: "Настя Дяченко", phone: "+380 63 450 10 23", items: "Худи Comfort (M)", sum: 1690, channel: "INSTAGRAM", position: 0 },
    ],
  });
  // Link production-stage funnel cards to real orders so the pipeline is consistent end-to-end.
  await prisma.funnelCard.create({
    data: {
      stage: "CUTTING",
      clientName: (await prisma.order.findUnique({ where: { id: cuttingOrders[0].id } }))!.clientName,
      items: "см. заказ " + cuttingOrders[0].number,
      sum: 0,
      channel: "INSTAGRAM",
    },
  });
  await prisma.funnelCard.create({
    data: {
      stage: "SEWING",
      clientName: (await prisma.order.findUnique({ where: { id: queueOrders[0].id } }))!.clientName,
      items: "см. заказ " + queueOrders[0].number,
      sum: 0,
      channel: "SITE",
    },
  });

  console.log("Seeding expenses…");
  const baseCats = ["Зарплаты", "Ткани и фурнитура", "Почта и логистика", "Реклама", "Аренда", "Прочее"];
  const expenseData: { year: number; month: number; category: string; description: string; sum: number }[] = [];
  for (let month = 2; month <= 7; month++) {
    for (const cat of baseCats) {
      const base: Record<string, number> = {
        "Зарплаты": 68000,
        "Ткани и фурнитура": 34000,
        "Почта и логистика": 9000,
        "Реклама": 21000,
        "Аренда": 15000,
        "Прочее": 4000,
      };
      expenseData.push({
        year: 2026,
        month,
        category: cat,
        description: `${cat} — ${["февраль", "март", "апрель", "май", "июнь", "июль"][month - 2]} 2026`,
        sum: Math.round(base[cat] * (0.85 + Math.random() * 0.3)),
      });
    }
  }
  expenseData.push({ year: 2026, month: 6, category: "Курьер", description: "Разовая курьерская доставка", sum: 1200 });
  await prisma.expense.createMany({ data: expenseData });

  console.log("Seeding tasks…");
  await prisma.task.createMany({
    data: [
      { title: "Согласовать баннер для акции «Літо»", assignee: employees["smm@gofit.ua"].name, employeeId: employees["smm@gofit.ua"].id, dueLabel: "Сегодня", urgent: true, done: false },
      { title: "Позвонить VIP-клиентке Марине Ковальчук", assignee: manager.name, employeeId: manager.id, dueLabel: "Сегодня", urgent: true, done: false },
      { title: "Проверить остатки ткани «Бифлекс Elite»", assignee: "Склад", dueLabel: "Завтра", urgent: false, done: false },
      { title: "Обновить прайс на индивидуальный пошив", assignee: manager.name, employeeId: manager.id, dueLabel: "На этой неделе", urgent: false, done: false },
      { title: "Отправить отзывы клиенток в закреп Instagram", assignee: employees["smm@gofit.ua"].name, employeeId: employees["smm@gofit.ua"].id, dueLabel: "На этой неделе", urgent: false, done: true },
      { title: "Сверить зарплату швей за июнь", assignee: manager.name, employeeId: manager.id, dueLabel: "1 июля", urgent: false, done: true },
    ],
  });

  console.log("Seeding award history…");
  const now = new Date();
  await prisma.awardEntry.createMany({
    data: [
      { employeeId: employees["oksana@gofit.ua"].id, when: new Date(2026, 5, 28), label: "Топ месяца", tier: "GOLD", glyph: "★", note: "Больше всего сшито за июнь" },
      { employeeId: employees["oksana@gofit.ua"].id, when: new Date(2026, 5, 20), label: "Без брака", tier: "GREEN", glyph: "✓", note: "Ни одного возврата по браку за месяц" },
      { employeeId: employees["irina@gofit.ua"].id, when: new Date(2026, 5, 15), label: "Топ недели", tier: "SILVER", glyph: "★", note: "Лучший результат за неделю" },
      { employeeId: employees["irina@gofit.ua"].id, when: new Date(2026, 5, 22), label: "Возврат", tier: "RED", glyph: "!", note: "Заказ №1036 — возврат по размеру" },
      { employeeId: employees["lyudmila@gofit.ua"].id, when: new Date(2026, 5, 10), label: "Раньше всех", tier: "BRONZE", glyph: "»", note: "Сдала заказ на 2 дня раньше срока" },
      { employeeId: employees["natalia@gofit.ua"].id, when: new Date(2026, 5, 5), label: "Без единого срыва", tier: "GREEN", glyph: "✓", note: "Все сроки соблюдены за месяц" },
      { employeeId: employees["oksana@gofit.ua"].id, when: new Date(2026, 4, 30), label: "Топ года", tier: "GOLD", glyph: "★", note: "Лидер по сшитым изделиям с начала года" },
    ],
  });

  console.log(`Done. Last order number: ${orderNumber - 1}. Now: ${now.toISOString()}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
