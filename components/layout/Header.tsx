'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
import { Menu, X, Plus, User, LogOut, MessageCircle, FileText } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { user, profile, signOut } = useAuth()
  const router = useRouter()

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Логотип */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link href="/" className="flex items-center space-x-2">
              <div className="text-2xl font-bold text-gradient hover:animate-glow transition-all duration-300">
                ONZA
              </div>
            </Link>
          </motion.div>

                      {/* Навигация (десктоп) - минимальная */}
            <nav className="hidden md:flex items-center space-x-8">
              {/* Убрали навигацию для чистоты дизайна */}
            </nav>

          {/* Действия */}
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {/* Авторизованный пользователь */}
                {!!profile && (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link href="/deals">
                      <Button variant="ghost" size="sm" className="hidden md:flex">
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Сделки
                      </Button>
                    </Link>
                  </motion.div>
                )}
                
                {profile?.role === 'client' && (
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link href="/orders/create">
                      <Button size="sm" className="hidden md:flex btn-gradient">
                        <Plus className="w-4 h-4 mr-2" />
                        Создать заказ
                      </Button>
                    </Link>
                  </motion.div>
                )}

                {/* Меню пользователя */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-primary-600" />
                    </div>
                    <span className="hidden md:block text-sm font-medium text-gray-700">
                      {profile?.name}
                    </span>
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
                      >
                      <Link
                        href="/profile"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setUserMenuOpen(false)}
                      >
                        <User className="w-4 h-4 mr-2" />
                        Профиль
                      </Link>
                      {profile && (
                        <Link
                          href="/deals"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 md:hidden"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <MessageCircle className="w-4 h-4 mr-2" />
                          Сделки
                        </Link>
                      )}
                      {profile?.role === 'client' && (
                        <Link
                          href="/orders/create"
                          className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 md:hidden"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Создать заказ
                        </Link>
                      )}
                      <button
                        onClick={handleSignOut}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Выйти
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                {/* Неавторизованный пользователь */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link href="/auth/signin">
                    <Button variant="ghost" size="sm">
                      Войти
                    </Button>
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link href="/auth/signup">
                    <Button size="sm" className="btn-gradient">
                      Регистрация
                    </Button>
                  </Link>
                </motion.div>
              </>
            )}

            {/* Мобильное меню - только для неавторизованных */}
            {!user && (
              <button
                className="md:hidden p-2"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Мобильная навигация - только для неавторизованных */}
        <AnimatePresence>
          {mobileMenuOpen && !user && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden border-t border-gray-200"
            >
              <motion.nav
                initial={{ y: -20 }}
                animate={{ y: 0 }}
                exit={{ y: -20 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="py-4 space-y-4"
              >
                <div className="space-y-2 px-4">
                  <Link
                    href="/auth/signin"
                    className="block w-full text-center text-gray-700 hover:text-primary-600 transition-colors py-2 px-4 rounded-lg hover:bg-gray-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Войти
                  </Link>
                  <Link
                    href="/auth/signup"
                    className="block w-full text-center bg-primary-600 text-white py-2 px-4 rounded-lg hover:bg-primary-700 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Регистрация
                  </Link>
                </div>
              </motion.nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
} 