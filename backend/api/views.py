from rest_framework import viewsets, status, filters
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from django.db import transaction
from .models import Cliente, Produto, Venda, ItemVenda
from .serializers import ClienteSerializer, ProdutoSerializer, VendaSerializer
from datetime import date
from rest_framework.views import APIView

# 1. ViewSet para Clientes (CRUD + Busca)
class ClienteViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated] # Protege a rota
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer
    
    # Habilita a busca (ex: /api/clientes/?search=joao)
    filter_backends = [filters.SearchFilter]
    search_fields = ['nome']

# 2. ViewSet para Produtos (CRUD + Busca)
class ProdutoViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated] # Protege a rota
    queryset = Produto.objects.all()
    serializer_class = ProdutoSerializer
    
    # Habilita a busca (ex: /api/produtos/?search=racao)
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nome']
    ordering_fields = ['nome'] # Permite ordenação (ex: /api/produtos/?ordering=nome)


# 3. ViewSet para Vendas (Lógica de Negócio)
class VendaViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = VendaSerializer
    
    def get_queryset(self):
        """ Lista vendas, mais recentes primeiro """
        return Venda.objects.all().order_by('-data_venda', '-id')

    @action(detail=False, methods=['post'], url_path='realizar')
    @transaction.atomic
    def realizar_venda(self, request):
        # ... (Todo o seu código de 'realizar_venda' continua aqui, sem mudança) ...
        cliente_id = request.data.get('cliente_id')
        produto_id = request.data.get('produto_id')
        quantidade = int(request.data.get('quantidade', 0))
        data_venda_str = request.data.get('data_venda')

        # (Validações de dados incompletos e quantidade > 0)
        if not all([cliente_id, produto_id, quantidade, data_venda_str]):
            return Response({"error": "Dados incompletos."}, status=status.HTTP_400_BAD_REQUEST)
        if quantidade <= 0:
             return Response({"error": "Quantidade deve ser maior que zero."}, status=status.HTTP_400_BAD_REQUEST)

        try:
            # (Busca de produto e cliente)
            produto = Produto.objects.select_for_update().get(id=produto_id)
            cliente = Cliente.objects.get(id=cliente_id)
            data_venda = date.fromisoformat(data_venda_str)

            # (Verificação de estoque)
            if produto.quantidade < quantidade:
                return Response(
                    {"error": f"Estoque insuficiente. Disponível: {produto.quantidade}"}, 
                    status=status.HTTP_400_BAD_REQUEST
                )

            # (Cálculo, subtração de estoque, criação de Venda e ItemVenda)
            valor_total_item = produto.preco * quantidade
            produto.quantidade -= quantidade
            produto.save()
            
            nova_venda = Venda.objects.create(
                cliente=cliente,
                data_venda=data_venda,
                valor_total=valor_total_item
            )
            
            ItemVenda.objects.create(
                venda=nova_venda,
                produto=produto,
                quantidade=quantidade,
                preco_unitario=produto.preco
            )

            # (Resumo da venda - ADICIONEI 'produto_id' para o frontend)
            resumo = {
                "id_venda": nova_venda.id,
                "cliente": cliente.nome,
                "produto": produto.nome,
                "quantidade": quantidade,
                "valor_total": valor_total_item,
                "data": data_venda_str,
                "novo_estoque": produto.quantidade,
                "produto_id": produto.id # Garante que o frontend possa atualizar o produto certo
            }
            
            return Response(resumo, status=status.HTTP_201_CREATED)

        except Produto.DoesNotExist:
            return Response({"error": "Produto não encontrado."}, status=status.HTTP_404_NOT_FOUND)
        except Cliente.DoesNotExist:
            return Response({"error": "Cliente não encontrado."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# 5. ADICIONE ESTA NOVA VIEW NO FINAL DO ARQUIVO
class DashboardStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, format=None):
        try:
            # 1. Total de Clientes
            total_clientes = Cliente.objects.count()
            
            # 2. Vendas feitas hoje
            vendas_hoje = Venda.objects.filter(data_venda=date.today()).count()
            
            # 3. Produtos em baixo estoque (Regra: < 5 unidades)
            produtos_baixo_estoque_count = Produto.objects.filter(quantidade__lt=5).count()
            
            # Bônus: Pega o nome dos 5 produtos mais críticos
            produtos = Produto.objects.filter(quantidade__lt=5).order_by('quantidade')
            lista_produtos_baixo_estoque = [
                f"{p.nome} (Estoque: {p.quantidade})" for p in produtos[:5]
            ]

            stats = {
                "total_clientes": total_clientes,
                "vendas_hoje": vendas_hoje,
                "produtos_baixo_estoque_count": produtos_baixo_estoque_count,
                "lista_produtos_baixo_estoque": lista_produtos_baixo_estoque
            }
            return Response(stats, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)