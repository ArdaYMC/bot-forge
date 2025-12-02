export interface Bot {
    id: string;
    name: string;
    role: string;
    avatar: string;
    createdAt: number;
    model: string;
    tone?: string;
    style?: string;
    knowledgeBase?: string;
    color?: string;
    useWebSearch?: boolean;
}

export interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
}

export interface Session {
    id: string;
    user_id: string;
    bot_id: string;
    title: string;
    created_at: string;
    updated_at: string;
}
