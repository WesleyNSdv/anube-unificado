export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      Produtos: {
        Row: {
          id: number;
          created_at: string;
          "descrição": string | null;
          categoria: string | null;
          disponivel: boolean | null;
          nome: string | null;
        };
        Insert: {
          id?: number;
          created_at?: string;
          "descrição"?: string | null;
          categoria?: string | null;
          disponivel?: boolean | null;
          nome?: string | null;
        };
        Update: {
          id?: number;
          created_at?: string;
          "descrição"?: string | null;
          categoria?: string | null;
          disponivel?: boolean | null;
          nome?: string | null;
        };
        Relationships: [];
      };
      pedidos: {
        Row: {
          id: number;
          created_at: string;
          name: string | null;
          type: string | null;
          "dafault value": string | null;
          primary: string | null;
          status: string;
        };
        Insert: {
          id?: number;
          created_at?: string;
          name?: string | null;
          type?: string | null;
          "dafault value"?: string | null;
          primary?: string | null;
          status?: string;
        };
        Update: {
          id?: number;
          created_at?: string;
          name?: string | null;
          type?: string | null;
          "dafault value"?: string | null;
          primary?: string | null;
          status?: string;
        };
        Relationships: [];
      };
      Itens_Pedido: {
        Row: {
          id: number;
          created_at: string;
          "pedido_ id": number | null;
          pedido_id: number | null;
          produto_id: number | null;
          quantidade: number | null;
        };
        Insert: {
          id?: number;
          created_at?: string;
          "pedido_ id"?: number | null;
          pedido_id?: number | null;
          produto_id?: number | null;
          quantidade?: number | null;
        };
        Update: {
          id?: number;
          created_at?: string;
          "pedido_ id"?: number | null;
          pedido_id?: number | null;
          produto_id?: number | null;
          quantidade?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "fk_produto";
            columns: ["produto_id"];
            isOneToOne: false;
            referencedRelation: "Produtos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fk_itens_pedido_pedido_id";
            columns: ["pedido_id"];
            isOneToOne: false;
            referencedRelation: "pedidos";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      criar_pedido: {
        Args: { p_itens: Json };
        Returns: number;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
