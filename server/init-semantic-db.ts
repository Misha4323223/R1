
import { db } from './db';
import { users, userProfiles, learningPatterns, projectMemory, emotionalHistory, semanticCache } from '../shared/schema';
import { sql, lt } from 'drizzle-orm';

/**
 * Инициализация семантических таблиц с начальными данными
 */
export async function initializeSemanticDatabase() {
  console.log('🚀 Инициализация семантической базы данных...');
  
  try {
    // Проверяем подключение
    await db.execute('SELECT 1');
    console.log('✅ Подключение к PostgreSQL успешно');
    
    // Проверяем существование таблиц
    const tableCheck = await db.execute(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('users', 'user_profiles', 'learning_patterns', 'project_memory', 'emotional_history', 'semantic_cache')
    `);
    
    const tableCount = Array.isArray(tableCheck) ? tableCheck.length : (tableCheck.rows ? tableCheck.rows.length : 0);
    console.log(`📊 Найдено семантических таблиц: ${tableCount}/6`);
    
    if (tableCheck.length < 6) {
      console.log('⚠️ Не все семантические таблицы созданы. Выполните миграции:');
      console.log('npx drizzle-kit migrate');
      return false;
    }
    
    // Проверяем наличие пользователей
    const usersCount = await db.select().from(users).limit(1);
    let defaultUserId = 1;
    
    if (usersCount.length === 0) {
      console.log('👤 Создаем пользователя по умолчанию...');
      
      // Создаем пользователя по умолчанию
      const insertedUser = await db.insert(users).values({
        username: 'system',
        password: 'system_password_hash',
        displayName: 'Системный пользователь',
        isOnline: true
      }).returning({ id: users.id });
      
      defaultUserId = insertedUser[0].id;
      console.log(`✅ Пользователь по умолчанию создан с ID: ${defaultUserId}`);
    } else {
      // Используем первого доступного пользователя
      const firstUser = await db.select({ id: users.id }).from(users).limit(1);
      defaultUserId = firstUser[0].id;
      console.log(`👤 Используем существующего пользователя с ID: ${defaultUserId}`);
    }
    
    // Добавляем начальные данные (если таблицы пустые)
    const userProfilesCount = await db.select().from(userProfiles).limit(1);
    
    if (userProfilesCount.length === 0) {
      console.log('📝 Добавляем начальные данные...');
      
      // Создаем профиль по умолчанию для пользователя
      await db.insert(userProfiles).values({
        userId: defaultUserId,
        favoriteColors: ['синий', 'зеленый', 'белый'],
        preferredStyles: ['минималистичный', 'современный'],
        designComplexity: 'medium',
        totalInteractions: 0
      }).onConflictDoNothing();
      
      // Добавляем базовые паттерны обучения
      await db.insert(learningPatterns).values([
        {
          userId: defaultUserId,
          pattern: 'предпочитает простые формы',
          category: 'design_preference',
          confidence: 70,
          successRate: 80,
          timesUsed: 0
        },
        {
          userId: defaultUserId,
          pattern: 'часто использует синий цвет',
          category: 'color_preference',
          confidence: 60,
          successRate: 75,
          timesUsed: 0
        }
      ]).onConflictDoNothing();
      
      console.log('✅ Начальные данные добавлены');
    }
    
    // Очистка старого кэша
    await db.delete(semanticCache).where(
      lt(semanticCache.expiresAt, sql`NOW()`)
    );
    
    console.log('🧹 Старый кэш очищен');
    console.log('✅ Семантическая база данных готова к работе');
    
    return true;
    
  } catch (error) {
    console.error('❌ Ошибка инициализации семантической БД:', error);
    return false;
  }
}

// Экспорт для использования в других модулях
export { userProfiles, learningPatterns, projectMemory, emotionalHistory, semanticCache };
