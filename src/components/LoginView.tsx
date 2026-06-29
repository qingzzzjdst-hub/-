import { useState } from 'react';
import { ArrowRight, Mail, Lock } from 'lucide-react';
import { Language } from '../types';

export function LoginView({ onLogin, language }: { onLogin: () => void, language: Language }) {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="flex-1 flex flex-col relative bg-soft-bg overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img 
          src="/login-bg.png" 
          className="w-full h-full object-cover opacity-90" 
          alt="background" 
          onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200&auto=format&fit=crop" }}
        />
      </div>

      <div className="relative z-10 flex flex-col h-full px-6 pt-12 pb-8">
        <h1 className="text-[60px] font-medium leading-[1.1] text-soft-text mb-8 mt-[100px] text-center mr-[23px]">
          {language === 'zh' ? '路集' : 'LuJi'}
        </h1>

        <div className="mt-auto">
          <div className="bg-white rounded-[32px] p-6 shadow-xl">
            <h2 className="text-xl font-bold text-soft-text mb-6">
              {isLogin 
                ? (language === 'zh' ? '欢迎回来' : 'Welcome back') 
                : (language === 'zh' ? '创建账号' : 'Create an account')
              }
            </h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex items-center bg-soft-bg border border-soft-accent/30 rounded-[20px] px-4 py-3">
                <Mail size={18} className="text-soft-text-light mr-3" />
                <input 
                  type="email" 
                  placeholder={language === 'zh' ? "邮箱或用户名" : "Email or Username"}
                  className="bg-transparent w-full outline-none text-sm font-semibold text-soft-text placeholder:text-soft-text-light"
                />
              </div>
              <div className="flex items-center bg-soft-bg border border-soft-accent/30 rounded-[20px] px-4 py-3">
                <Lock size={18} className="text-soft-text-light mr-3" />
                <input 
                  type="password" 
                  placeholder={language === 'zh' ? "密码" : "Password"}
                  className="bg-transparent w-full outline-none text-sm font-semibold text-soft-text placeholder:text-soft-text-light"
                />
              </div>
            </div>

            <button 
              onClick={onLogin}
              className="w-full bg-soft-text text-white rounded-[20px] py-4 flex items-center justify-center gap-2 font-bold shadow-md hover:shadow-lg hover:opacity-90 transition-all group"
            >
              <span>{isLogin 
                ? (language === 'zh' ? '登录' : 'Sign In') 
                : (language === 'zh' ? '注册' : 'Sign Up')
              }</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>

            <div className="mt-6 text-center">
              <button 
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm font-semibold text-soft-text-light hover:text-soft-text transition-colors"
              >
                {isLogin 
                  ? (language === 'zh' ? "没有账号？点击注册" : "Don't have an account? Sign up") 
                  : (language === 'zh' ? "已有账号？点击登录" : "Already have an account? Sign in")
                }
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
