const tarefasModel = require('../models/tarefasModel');

const DEFAULT_PAGE_SIZE = 10;

module.exports = {
    // Listagem com paginação
    index: async (req, res) => {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const pageSize = DEFAULT_PAGE_SIZE;
        const offset = (page - 1) * pageSize;

        try {
            const total = await tarefasModel.count();
            const tarefas = await tarefasModel.find(offset, pageSize);
            const totalPages = Math.max(Math.ceil(total / pageSize), 1);

            res.render('tarefas/index', {
                tarefas,
                page,
                totalPages,
                pageSize,
                total
            });
        } catch (err) {
            console.error('Erro ao listar tarefas:', err);
            res.status(500).send('Erro interno');
        }
    },

    // Formulário para nova tarefa
    createForm: (req, res) => {
        res.render('tarefas/form', { tarefa: null });
    },

    // Inclusão
    store: async (req, res) => {
        const { titulo, descricao } = req.body;
        const concluida = !!req.body.concluida;

        if (!titulo || titulo.trim() === '') {
            return res.status(400).send('O título é obrigatório.');
        }

        try {
            await tarefasModel.create({ titulo: titulo.trim(), descricao: descricao || '', concluida });
            res.redirect('/tarefas');
        } catch (err) {
            console.error('Erro ao criar tarefa:', err);
            res.status(500).send('Erro ao criar tarefa');
        }
    },

    // Formulário de edição
    editForm: async (req, res) => {
        const id = req.params.id;
        try {
            const tarefa = await tarefasModel.findById(id);
            if (!tarefa) return res.status(404).send('Tarefa não encontrada');
            res.render('tarefas/form', { tarefa });
        } catch (err) {
            console.error('Erro ao carregar tarefa:', err);
            res.status(500).send('Erro interno');
        }
    },

    // Alteração
    update: async (req, res) => {
        const id = req.params.id;
        const { titulo, descricao } = req.body;
        const concluida = !!req.body.concluida;

        if (!titulo || titulo.trim() === '') {
            return res.status(400).send('O título é obrigatório.');
        }

        try {
            const updated = await tarefasModel.update(id, { titulo: titulo.trim(), descricao: descricao || '', concluida });
            if (!updated) return res.status(404).send('Tarefa não encontrada');
            res.redirect('/tarefas');
        } catch (err) {
            console.error('Erro ao atualizar tarefa:', err);
            res.status(500).send('Erro ao atualizar tarefa');
        }
    },

    // Exclusão
    destroy: async (req, res) => {
        const id = req.params.id;
        try {
            const removed = await tarefasModel.delete(id);
            if (!removed) return res.status(404).send('Tarefa não encontrada');
            res.redirect('/tarefas');
        } catch (err) {
            console.error('Erro ao excluir tarefa:', err);
            res.status(500).send('Erro ao excluir tarefa');
        }
    }
};