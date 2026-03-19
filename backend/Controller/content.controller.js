const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// ყველა ელემენტის წამოღება გვერდის მიხედვით
exports.getPageContent = async (req, res) => {
    const { pageName } = req.params;
    const elements = await prisma.pageElement.findMany({ where: { pageName } });
    res.json(elements);
};

// ელემენტის განახლება (ადმინი როცა ცვლის რამეს)
exports.updateElement = async (req, res) => {
    const { id } = req.params;
    const { content, styles } = req.body; // styles არის ობიექტი {color: 'red', top: '10px'...}
    
    const updated = await prisma.pageElement.update({
        where: { id },
        data: { content, styles }
    });
    res.json(updated);
};