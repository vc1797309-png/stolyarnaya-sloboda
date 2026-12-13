import type { LucideIcon } from 'lucide-react';
import { Armchair, Box, Lamp, Heart, ToyBrick, PanelsTopLeft, ChefHat, Gem } from 'lucide-react';

import hero from '../assets/visuals/sloboda-hero.jpg';
import furniture from '../assets/visuals/category-furniture.jpg';
import kitchen from '../assets/visuals/category-kitchen.jpg';
import toys from '../assets/visuals/category-toys.jpg';
import decor from '../assets/visuals/category-decor.jpg';
import turned from '../assets/visuals/category-turned.jpg';
import carving from '../assets/visuals/category-carving.jpg';
import boards from '../assets/visuals/category-boards.jpg';
import custom from '../assets/visuals/category-custom.jpg';
import stool from '../assets/visuals/product-stool.jpg';
import bowl from '../assets/visuals/product-bowl.jpg';
import fox from '../assets/visuals/product-fox.jpg';
import keyrack from '../assets/visuals/product-keyrack.jpg';
import lamp from '../assets/visuals/product-lamp.jpg';
import servers from '../assets/visuals/product-servers.jpg';
import box from '../assets/visuals/product-box.jpg';
import bird from '../assets/visuals/product-bird.jpg';
import anna from '../assets/visuals/maker-anna.jpg';
import ilya from '../assets/visuals/maker-ilya.jpg';
import marina from '../assets/visuals/maker-marina.jpg';
import pavel from '../assets/visuals/maker-pavel.jpg';
import darya from '../assets/visuals/maker-darya.jpg';
import planing from '../assets/visuals/article-planing.jpg';
import timber from '../assets/visuals/article-timber.jpg';
import joinery from '../assets/visuals/article-joinery.jpg';
import workbench from '../assets/visuals/article-workbench.jpg';

export const heroImage = hero;
export const categories: { title: string; slug: string; count: string; image: string; icon: LucideIcon }[] = [
  { title: 'Мебель', slug: 'mebel', count: 'Работы мастеров', image: furniture, icon: Armchair },
  { title: 'Посуда', slug: 'posuda', count: 'Работы мастеров', image: kitchen, icon: ChefHat },
  { title: 'Токарные изделия', slug: 'tokarnye-izdeliya', count: 'Работы мастеров', image: turned, icon: Lamp },
  { title: 'Резьба', slug: 'rezba', count: 'Работы мастеров', image: carving, icon: PanelsTopLeft },
  { title: 'Разделочные доски', slug: 'razdelochnye-doski', count: 'Работы мастеров', image: boards, icon: Box },
  { title: 'Игрушки', slug: 'igrushki', count: 'Работы мастеров', image: toys, icon: ToyBrick },
  { title: 'Декор и вазы', slug: 'dekor-i-vazy', count: 'Работы мастеров', image: decor, icon: Gem },
  { title: 'Заказные работы', slug: 'zakaznye-raboty', count: 'Работы мастеров', image: custom, icon: Heart },
];
export const products = [
  { slug: 'taburet-liniya', name: 'Табурет «Линия»', maker: 'Илья Корнеев', price: '18 500 ₽', image: stool, tag: 'Новинка' },
  { slug: 'chasha-reka', name: 'Чаша «Река»', maker: 'Анна Рощина', price: '4 200 ₽', image: bowl, tag: 'В наличии' },
  { slug: 'lis-kuzya', name: 'Лис Кузя', maker: 'Марина Соколова', price: '2 800 ₽', image: fox, tag: 'Новинка' },
  { slug: 'kluchnica-tihiy-dom', name: 'Ключница «Тихий дом»', maker: 'Павел Климов', price: '6 900 ₽', image: keyrack, tag: 'Единственный экземпляр' },
  { slug: 'svetilnik-vecher', name: 'Светильник «Вечер»', maker: 'Дарья Лескова', price: '12 400 ₽', image: lamp, tag: 'Новинка' },
  { slug: 'lopatki-vishnya', name: 'Лопатки из вишни', maker: 'Анна Рощина', price: '2 100 ₽', image: servers, tag: 'В наличии' },
  { slug: 'shkatulka-smena', name: 'Шкатулка «Смена»', maker: 'Илья Корнеев', price: '5 600 ₽', image: box, tag: 'Новинка' },
  { slug: 'ptitsa-na-vetke', name: 'Птица на ветке', maker: 'Марина Соколова', price: '3 700 ₽', image: bird, tag: 'В наличии' },
];
export const makers = [
  { name: 'Анна Рощина', role: 'Посуда и вещи для дома', image: anna, slug: 'anna-roshchina', years: 'В мастерской 8 лет' },
  { name: 'Илья Корнеев', role: 'Мебель и столярные соединения', image: ilya, slug: 'ilya-korneev', years: 'В мастерской 12 лет' },
  { name: 'Марина Соколова', role: 'Резьба и деревянные игрушки', image: marina, slug: 'marina-sokolova', years: 'В мастерской 16 лет' },
  { name: 'Павел Климов', role: 'Предметы из массива', image: pavel, slug: 'pavel-klimov', years: 'В мастерской 6 лет' },
  { name: 'Дарья Лескова', role: 'Свет и малые формы', image: darya, slug: 'darya-leskova', years: 'В мастерской 5 лет' },
];
export const articles = [
  { title: 'С чего начинается хорошая вещь', date: '12 марта 2025', image: planing, slug: 's-chego-nachinaetsya-veshch' },
  { title: 'Как мы выбираем дерево', date: '28 февраля 2025', image: timber, slug: 'kak-vybiraem-derevo' },
  { title: 'Соединение, которому не нужна фурнитура', date: '9 февраля 2025', image: joinery, slug: 'soedinenie-bez-furnitury' },
  { title: 'Пять минут тишины в мастерской', date: '24 января 2025', image: workbench, slug: 'pyat-minut-tishiny' },
];
export const reviews = [
  { quote: 'Покупала разделочную доску у Анны. Видно, что вещь делали не на скорость: дерево гладкое, рисунок красивый, рука сама к ней тянется.', name: 'Екатерина М.', detail: 'Омск · доска из ясеня' },
  { quote: 'Наконец-то нашёл подарок, в котором есть история. Павел показал фото процесса и привёз табурет сам. Очень по-домашнему.', name: 'Александр П.', detail: 'Омск · табурет «Линия»' },
  { quote: 'Заказали игрушку для дочки — теперь лис живёт на полке рядом с кроватью. Спасибо мастерам за настоящее тепло.', name: 'Ольга С.', detail: 'Тара · игрушка «Кузя»' },
];
